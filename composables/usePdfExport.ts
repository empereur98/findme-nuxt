import type { Address } from '~/types'

export function usePdfExport() {
  const store = useAppStore()
  const pdfMake = usePDFMake()

  const generatePdf = async (addr: Address): Promise<string | null> => {
    try {
      if (!pdfMake) {
        console.error('pdfMake is not available (server-side render context).')
        return null
      }

      let base64Image = null
      if (addr.imageFacade) {
        try {
          let highResUrl = addr.imageFacade;
          if (highResUrl.includes('images.unsplash.com')) {
            // Get good resolution for PDF
            highResUrl = highResUrl.replace(/w=\d+/, 'w=600');
            if (highResUrl.includes('auto=format')) {
              highResUrl = highResUrl.replace('auto=format', 'fm=jpg');
            } else {
              highResUrl += '&fm=jpg';
            }
          }
          
          // Bypass cache to prevent CORS issues (only for http URLs)
          const isDataUrl = highResUrl.startsWith('data:image');
          const urlWithTimestamp = isDataUrl 
            ? highResUrl 
            : highResUrl + (highResUrl.includes('?') ? '&' : '?') + 't=' + new Date().getTime();

          base64Image = await new Promise((resolve) => {
            const img = new Image()
            img.crossOrigin = 'Anonymous'
            img.onload = () => {
              const canvas = document.createElement('canvas')
              const MAX_WIDTH = 600;
              let w = img.naturalWidth || img.width;
              let h = img.naturalHeight || img.height;
              
              if (w > MAX_WIDTH) {
                h = Math.round((h * MAX_WIDTH) / w);
                w = MAX_WIDTH;
              }
              
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d')
              if (ctx) {
                try {
                  // Fill white background to avoid alpha channel issues
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(0, 0, w, h);
                  ctx.drawImage(img, 0, 0, w, h);
                  
                  // Force output to PNG !
                  // pdfMake has a known critical bug where it corrupts JPEGs from canvas (stripes/grayscale).
                  // Exporting as PNG completely circumvents this issue.
                  resolve(canvas.toDataURL('image/png'))
                } catch (e) {
                  console.error('Canvas taint error, image cannot be exported', e)
                  resolve(null)
                }
              } else {
                resolve(null)
              }
            }
            img.onerror = () => resolve(null)
            img.src = urlWithTimestamp
          })
        } catch (err) {
          console.warn('Failed to load imageFacade for PDF', err)
        }
      }

      const docDefinition: any = {
        pageSize: 'A4' as const,
        pageMargins: [40, 50, 40, 60] as [number, number, number, number],

        header: {
          columns: [
            {
              text: 'ADREES findMe',
              style: 'headerTitle',
              margin: [40, 20, 0, 0] as [number, number, number, number],
            },
            {
              text: `Certificat Officiel · ${new Date().toLocaleDateString('fr-FR')}`,
              style: 'headerDate',
              alignment: 'right' as const,
              margin: [0, 20, 40, 0] as [number, number, number, number],
            },
          ],
        },

        footer: (_currentPage: number, _pageCount: number) => ({
          text: 'DOCUMENT OFFICIEL ADREES – GEOLINK AFRICA NODE · Secure digital addressing · verification compliant',
          style: 'footerText',
          alignment: 'center' as const,
          margin: [40, 10, 40, 0] as [number, number, number, number],
        }),

        content: [
          {
            text: 'CERTIFICAT D\'ADRESSAGE NUMÉRIQUE OFFICIEL',
            style: 'mainTitle',
            alignment: 'center' as const,
          },
          {
            text: 'Official Digital Geolocation Address Certificate',
            style: 'subTitle',
            alignment: 'center' as const,
          },
          {
            text: `Réf. : findMe-${addr.id}-${Date.now().toString().slice(-4)}`,
            style: 'docRef',
            alignment: 'center' as const,
            margin: [0, 4, 0, 20] as [number, number, number, number],
          },

          { canvas: [{ type: 'line' as const, x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 2, lineColor: '#059669' }] },
          { text: ' ', margin: [0, 8, 0, 8] as [number, number, number, number] },

          {
            columns: [
              {
                width: '*',
                stack: [
                  { text: 'CODE LOCALISATEUR (CODE PLUS)', style: 'sectionLabel' },
                  { text: addr.codePlus, style: 'codePlus' },
                  { text: 'Scanner le QR code pour la navigation en temps réel', fontSize: 8, color: '#6B7280', margin: [0, 10, 0, 0] },
                ],
              },
              {
                width: 100,
                qr: `https://findme.africa/go/${addr.codePlus}`, 
                fit: 80,
                alignment: 'right'
              },
              {
                width: 'auto',
                stack: [
                  { text: 'STATUT', style: 'sectionLabel', alignment: 'right' },
                  {
                    text: addr.status || 'Vérifié',
                    style: addr.status === 'Vérifié' ? 'statusVerified' : 'statusPending',
                    alignment: 'right',
                  },
                ],
              },
            ],
            margin: [0, 0, 0, 16],
          },

          { text: "IDENTIFICATION DE L'ADRESSE", style: 'sectionTitle' },
          {
            table: {
              widths: [160, '*'] as [number, string],
              body: [
                [{ text: 'Nom / Libellé', style: 'tableLabel' }, { text: addr.name || 'N/A', style: 'tableValue' }],
                [{ text: 'Usage sectoriel', style: 'tableLabel' }, { text: addr.type || 'N/A', style: 'tableValue' }],
                [{ text: 'Pays / Ville', style: 'tableLabel' }, { text: `${addr.city}, ${addr.country.toUpperCase()}`, style: 'tableValue' }],
                [{ text: 'Quartier', style: 'tableLabel' }, { text: addr.district, style: 'tableValue' }],
                [{ text: 'Repère / Description', style: 'tableLabel' }, { text: addr.landmark || 'N/A', style: 'tableValue' }],
                ...(addr.street ? [[{ text: 'Rue (Optionnel)', style: 'tableLabel' }, { text: addr.street, style: 'tableValue' }]] : []),
                [{ text: 'Latitude GPS', style: 'tableLabel' }, { text: String(addr.gps.lat), style: 'tableValue' }],
                [{ text: 'Longitude GPS', style: 'tableLabel' }, { text: String(addr.gps.lng), style: 'tableValue' }],
              ],
            },
            layout: 'lightHorizontalLines' as const,
            margin: [0, 6, 0, 20] as [number, number, number, number],
          },

          ...(base64Image ? [
            { text: 'FAÇADE DU BÂTIMENT / REPRÉSENTATION', style: 'sectionTitle' },
            {
              image: base64Image,
              width: 300,
              alignment: 'center' as const,
              margin: [0, 6, 0, 20] as [number, number, number, number],
            }
          ] : []),

          { text: 'AUTHENTIFICATION & CERTIFICATION', style: 'sectionTitle' },
          {
            table: {
              widths: [160, '*'] as [number, string],
              body: [
                [{ text: 'Bénéficiaire', style: 'tableLabel' }, { text: addr.ownerName || 'N/A', style: 'tableValue' }],
                [{ text: 'Email', style: 'tableLabel' }, { text: addr.ownerEmail || 'N/A', style: 'tableValue' }],
                [{ text: "Date d'émission", style: 'tableLabel' }, { text: addr.date || new Date().toISOString().split('T')[0], style: 'tableValue' }],
              ],
            },
            layout: 'lightHorizontalLines' as const,
            margin: [0, 6, 0, 0] as [number, number, number, number],
          },
        ],

        styles: {
          headerTitle: { fontSize: 10, bold: true, color: '#059669' },
          headerDate:  { fontSize: 8,  color: '#6B7280' },
          footerText:  { fontSize: 7,  color: '#9CA3AF' },
          mainTitle:   { fontSize: 18, bold: true, color: '#059669', margin: [0, 0, 0, 4] as [number, number, number, number] },
          subTitle:    { fontSize: 10, color: '#374151', margin: [0, 0, 0, 4] as [number, number, number, number] },
          docRef:      { fontSize: 8,  color: '#9CA3AF', italics: true },
          sectionTitle:{ fontSize: 12, bold: true, color: '#111827', margin: [0, 0, 0, 4] as [number, number, number, number] },
          sectionLabel:{ fontSize: 8,  bold: true, color: '#6B7280', margin: [0, 0, 0, 2] as [number, number, number, number] },
          codePlus:    { fontSize: 22, bold: true, color: '#047857', margin: [0, 2, 0, 0] as [number, number, number, number] },
          statusVerified:{ fontSize: 12, bold: true, color: '#059669' },
          statusPending: { fontSize: 12, bold: true, color: '#D97706' },
          tableLabel:  { fontSize: 9,  bold: true, color: '#374151', fillColor: '#F9FAFB' },
          tableValue:  { fontSize: 9,  color: '#111827' },
        },

        defaultStyle: { font: 'Roboto' },
      }

      const filename = `ADREES_Certificat_${addr.name.replace(/\s+/g, '_')}.pdf`
      pdfMake.createPdf(docDefinition).download(filename)
      return filename
    } catch (err) {
      console.error('PDF generation failure', err)
      return null
    }
  }

  return { generatePdf }
}
