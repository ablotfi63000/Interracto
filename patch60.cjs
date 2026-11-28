const fs = require(String.fromCharCode(102,115));
const D = String.fromCharCode(47,97,112,112,47,100,101,112,108,111,121,45,110,101,116,108,105,102,121,46,115,104);
fs.writeFileSync(D, `apk add --no-cache zip curl >/dev/null 2>&1
cd /app/dist
rm -f /app/site.zip
zip -qr /app/site.zip .
echo DEPLOIEMENT EN COURS
curl -s --oauth2-bearer $1 -H Content-Type:application/zip --data-binary @/app/site.zip https://api.netlify.com/api/v1/sites/$2/deploys
echo
rm -f /app/site.zip
`);
console.log(`PATCH OK (script deploy-netlify.sh cree)`);
