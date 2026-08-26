async function run() {
  try {
    const res = await fetch('http://localhost:8080/api/users');
    console.log(`Status: ${res.status}`);
    const text = await res.text();
    console.log(`Response: ${text.substring(0, 500)}`);
  } catch (e) {
    console.error(e);
  }
}
run();
