"""Copies selected real product screenshots into frontend/public/media as optimized WebP.
Usage: python3 -I tools/build_media.py <src_root> <capture_dir> <task_pdf_img_dir> <logo_dir>"""
import sys, os, json
from PIL import Image
SRC, CAP, TASK, LOGO = sys.argv[1:5]
OUT = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'public', 'media')
H = os.path.join(SRC, 'wifihotspot/Documentation/manual/images')
I = os.path.join(SRC, 'inventorymanagementmodule/docs/screenshots')
N = os.path.join(SRC, 'nijmitra.com')
E = os.path.join(SRC, 'onestopfullstop-ecommorce-and-enterprises/client/public/brand')
SEL = {
 'nxt-radius': [(f'{CAP}/radius-dashboard.png','dashboard'),(f'{CAP}/radius-subscribers.png','subscribers'),(f'{CAP}/radius-nas.png','nas-mikrotik-cisco'),(f'{CAP}/radius-packages.png','packages'),(f'{CAP}/radius-login.png','login'),(f'{CAP}/radius-customer-login.png','customer-portal')],
 'nxt-hotspot': [(f'{H}/40-org-dashboard.png','dashboard'),(f'{H}/03-portal-phone.png','captive-portal'),(f'{H}/45-org-nas.png','nas'),(f'{H}/46-org-wifi.png','wifi-networks'),(f'{H}/49-org-packages.png','packages'),(f'{H}/50-org-vouchers.png','vouchers'),(f'{H}/55-org-active-sessions.png','active-sessions'),(f'{H}/53-org-branding.png','branding'),(f'{H}/33-sa-radius-monitor.png','radius-monitor'),(f'{H}/12-sa-organizations.png','organizations')],
 'inventory-erp': [(f'{I}/69-organisation-dashboard.jpg','dashboard'),(f'{I}/28-products.jpg','products'),(f'{I}/32-purchase-order-editor.jpg','purchase-order'),(f'{I}/36-current-stock.jpg','current-stock'),(f'{I}/39-stock-ledger.jpg','stock-ledger'),(f'{I}/45-pos-cart.jpg','pos'),(f'{I}/48-asset-register.jpg','asset-register'),(f'{I}/58-report-builder.jpg','report-builder'),(f'{I}/60-tally-mappings.jpg','tally'),(f'{I}/63-barcode-labels.jpg','barcode-labels'),(f'{I}/67-batches-expiry.jpg','batches-expiry'),(f'{I}/72-mobile-dashboard.jpg','mobile')],
 'task-management': [(f'{TASK}/t-001.jpg','dashboard'),(f'{TASK}/t-020.jpg','my-tasks'),(f'{TASK}/t-022.jpg','task-detail'),(f'{TASK}/t-024.jpg','update-progress'),(f'{TASK}/t-046.jpg','team'),(f'{TASK}/t-051.jpg','workload'),(f'{TASK}/t-057.jpg','users-approval'),(f'{TASK}/t-065.jpg','create-user')],
 'nijmitra': [(f'{N}/NIJMITRA.Web/public/branding/screens/dashboard.webp','dashboard'),(f'{N}/android/play-store/tablet-10in/02-expenses.png','expenses'),(f'{N}/android/play-store/tablet-10in/03-documents.png','documents'),(f'{N}/android/play-store/tablet-10in/04-udhar.png','udhar'),(f'{N}/android/play-store/tablet-10in/05-calendar.png','calendar'),(f'{N}/android/play-store/tablet-10in/06-chat.png','chat'),(f'{N}/android/play-store/screenshots-marketing-en/05-passwords.png','passwords-mobile')],
 'ecommerce-suite': [(f'{E}/screenshot-wide.webp','home'),(f'{CAP}/eco2_vendor_register.png','vendor-onboarding'),(f'{E}/screenshot-narrow.webp','mobile')],
}
manifest = {}
for slug, items in SEL.items():
    os.makedirs(os.path.join(OUT, slug), exist_ok=True); manifest[slug] = []
    for src, name in items:
        im = Image.open(src).convert('RGB')
        for suffix, w in (('', 1600), ('-sm', 720)):
            c = im.copy()
            if c.width > w: c = c.resize((w, round(c.height * w / c.width)), Image.LANCZOS)
            c.save(os.path.join(OUT, slug, f'{name}{suffix}.webp'), 'WEBP', quality=80, method=6)
        full = Image.open(os.path.join(OUT, slug, f'{name}.webp'))
        manifest[slug].append({'name': name, 'w': full.width, 'h': full.height})
# brand
B = os.path.join(OUT, '..', 'brand'); os.makedirs(B, exist_ok=True)
logo = Image.open(f'{LOGO}/1.webp'); logo = logo.crop(logo.getbbox())
logo.save(f'{B}/logo.webp', 'WEBP', quality=90); logo.resize((600, round(logo.height*600/logo.width)), Image.LANCZOS).save(f'{B}/logo.png', optimize=True)
lw = logo.resize((480, round(logo.height*480/logo.width)), Image.LANCZOS); lw.save(f'{B}/logo-480.webp','WEBP',quality=90)
mark = Image.open(f'{LOGO}/2.webp'); mark = mark.crop(mark.getbbox())
side = max(mark.size); sq = Image.new('RGBA', (side, side), (0,0,0,0)); sq.paste(mark, ((side-mark.width)//2, (side-mark.height)//2))
sq.resize((512,512), Image.LANCZOS).save(f'{B}/mark-512.png', optimize=True)
sq.resize((192,192), Image.LANCZOS).save(f'{OUT}/../favicon-192.png', optimize=True)
sq.resize((48,48), Image.LANCZOS).save(f'{OUT}/../favicon.png', optimize=True)
bg = Image.new('RGBA', (180,180), (255,255,255,255)); m = sq.resize((150,150), Image.LANCZOS); bg.paste(m,(15,15),m); bg.convert('RGB').save(f'{OUT}/../apple-touch-icon.png')
sq.save(f'{OUT}/../favicon.ico', sizes=[(16,16),(32,32),(48,48)])
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
print({k: len(v) for k, v in manifest.items()})
