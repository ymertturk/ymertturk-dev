import PDFKit
let args = CommandLine.arguments
let doc = PDFDocument(url: URL(fileURLWithPath: args[1]))!
let from = Int(args[2])!, to = Int(args[3])!
print("PAGES", doc.pageCount)
for i in from...min(to, doc.pageCount-1) {
  print("=== PAGE \(i)")
  print(doc.page(at: i)?.string ?? "")
}
