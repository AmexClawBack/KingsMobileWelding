"""Refresh the public download from approved information only (reportlab + Pillow)."""
from pathlib import Path
import json
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import ImageReader
from PIL import Image

company = json.loads(Path('src/data/company.json').read_text(encoding='utf-8'))
out = Path('public/assets/docs')
out.mkdir(parents=True, exist_ok=True)
pdf = Canvas(str(out / 'KMW_Capabilities_Statement.pdf'), pagesize=(612,792))
pdf.setTitle(company['brand']+' | Capability Statement')
navy, yellow = '#07121E', '#FFD60A'
def box(x,y,w,h,color):
    pdf.setFillColor(color)
    pdf.rect(x,y,w,h,stroke=0,fill=1)

def line(x,y,t,size=11,bold=False,color=navy):
    pdf.setFont('Helvetica-Bold' if bold else 'Helvetica', size)
    pdf.setFillColor(color)
    pdf.drawString(x,y,t)

box(0,666,612,126,navy)
box(0,660,612,6,yellow)
pdf.drawImage(ImageReader(Image.open('public'+company['logo'])),34,685,191,86,mask='auto')
line(302,743,'CAPABILITY STATEMENT',19,True,'#ffffff')
line(302,721,company['name'],13,True,yellow)
line(302,700,company['city']+', '+company['state']+'  /  '+company['coverage'],11,False,'#ffffff')
line(36,612,'Field welding & fabrication',28,True)
line(36,586,company['availability'],12)
line(36,566,'Traveling crews for general contractors, fabricators, specialty trades and public works teams.')
for i,(title,detail) in enumerate([
    ('Structural steel','Field connections, joist reinforcement, column changes, frames and supports'),
    ('Bridges & rail','Expansion joints, repair plates, trestle rehabilitation and structural bracing'),
    ('Deep foundations','H-pile splices, pipe pile, casing, pile caps, sheet pile and temporary works'),
    ('Waterfront & utilities','Pier steel, bulkheads, gate supports, transmission poles and equipment stands'),
    ('Commercial & industrial','Roof openings, field fabrication, plant repairs and shutdown welding')]):
    y=526-i*40
    line(36,y,title,11,True)
    line(179,y,detail,10)
    box(36,y-15,540,0.7,'#c3ced6')
line(36,310,'Qualifications & procurement',19,True)
for i,(a,b) in enumerate(json.loads(Path('src/data/certifications.json').read_text())[j][1:] for j in range(5)):
    line(36,284-18*i,a+' '+b,11,True)
line(314,284,'SAM.gov registration and Virginia eVA',11,True)
line(314,260,'Available to prime contractors on request')
line(314,241,'Welder records, insurance, safety information,')
line(314,222,'W-9 and vendor prequalification support.')
line(36,165,'Selected completed scopes',19,True)
line(36,141,'Railroad trestle pile and bracing work in Chesapeake, night welding on a bridge expansion joint,')
line(36,123,'municipal water tower repair and steel joist reinforcement around rooftop equipment.')
box(0,0,612,86,navy)
line(36,55,'BIDS & PREQUALIFICATION',12,True,yellow)
line(36,30,company['phone']+'   /   '+company['email']+'   /   '+company['url'].split('//')[1],11,True,'#ffffff')
pdf.showPage()
pdf.save()
