import PDFKit
import Vision
// colocr <pdf> <from> <to> <lang> : OCR each half column separately; prints page, col, y(top), x, h, text
let a=CommandLine.arguments, d=PDFDocument(url:URL(fileURLWithPath:a[1]))!
for n in Int(a[2])!...Int(a[3])! { let p=d.page(at:n-1)!, b=p.bounds(for:.cropBox), k=3400.0/b.width
 // divider sits at ~.50 on odd printed pages and ~.455 on even ones
 let mid = n%2==1 ? 0.502 : 0.457
 for (ci,r) in [(0,(0.05,mid)),(1,(mid,0.93))] {
  let W=(r.1-r.0)*b.width*k, y0=0.08, y1=0.915, H=(y1-y0)*b.height*k
  let c=CGContext(data:nil,width:Int(W),height:Int(H),bitsPerComponent:8,bytesPerRow:0,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
  c.setFillColor(CGColor(red:1,green:1,blue:1,alpha:1)); c.fill(CGRect(x:0,y:0,width:W,height:H))
  c.translateBy(x:-r.0*b.width*k,y:-(1-y1)*b.height*k); c.scaleBy(x:k,y:k); c.translateBy(x:-b.minX,y:-b.minY); p.draw(with:.cropBox,to:c)
  let q=VNRecognizeTextRequest(); q.recognitionLevel = .accurate; q.recognitionLanguages=[a[4]]; q.usesLanguageCorrection = a[4]=="en-US"
  try! VNImageRequestHandler(cgImage:c.makeImage()!).perform([q])
  for o in q.results ?? [] { let t=o.topCandidates(1)[0].string, bb=o.boundingBox
   print("\(n)\t\(ci)\t\(String(format:"%.4f",1-bb.midY))\t\(String(format:"%.3f",bb.minX))\t\(String(format:"%.3f",bb.maxX))\t\(t)") }
 } }
