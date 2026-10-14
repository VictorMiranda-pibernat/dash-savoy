import urllib.request
import re

url = "https://lactalis-kpi-dashboard-upxmenyuzq-rj.a.run.app"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
html = urllib.request.urlopen(req).read().decode("utf-8")
print("HTML length:", len(html))

m = re.search(r'src="(/assets/index-[^"]+\.js)"', html)
if m:
    js_url = url + m.group(1)
    print("JS URL:", js_url)
    req_js = urllib.request.Request(js_url, headers={"User-Agent": "Mozilla/5.0"})
    js = urllib.request.urlopen(req_js).read().decode("utf-8")
    print("JS length:", len(js))
    print("Contains 080472 (hardcoded item):", "080472" in js)
    print("Contains Mariana Stroh:", "Mariana Stroh" in js)
    print("Contains Nenhuma despesa operacional:", "Nenhuma despesa operacional" in js)
else:
    print("Asset not found in HTML:", html[:300])
