apk add --no-cache zip curl >/dev/null 2>&1
cd /app/dist
rm -f /app/site.zip
zip -qr /app/site.zip .
echo DEPLOIEMENT EN COURS
curl -s --oauth2-bearer $1 -H Content-Type:application/zip --data-binary @/app/site.zip https://api.netlify.com/api/v1/sites/$2/deploys
echo
rm -f /app/site.zip
