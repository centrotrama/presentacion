// Lector de WordPerfect para «Imagen corporativa»: pasa a la página lo que libwpd va leyendo, una orden por línea en JSON.
#include <string>
#include <cstdio>
#include <cstdlib>
#include <librevenge/librevenge.h>
#include <librevenge-stream/librevenge-stream.h>
#include <librevenge-generators/librevenge-generators.h>
#include <libwpd/libwpd.h>
#include <libwpg/libwpg.h>
#include <emscripten.h>
using namespace librevenge;
static std::string S;
static void cad(const char *t) { S += '"'; for (; t && *t; ++t) { unsigned char c = *t; if (c == '"' || c == '\\') { S += '\\'; S += c; } else if (c < 32) { char b[8]; snprintf(b, 8, "\\u%04x", c); S += b; } else S += c; } S += '"'; }
static void props(const RVNGPropertyList &l) {
  S += '{'; bool p = true; RVNGPropertyList::Iter i(l);
  for (i.rewind(); i.next();) { std::string k = i.key(); if (k == "office:binary-data") continue; if (!p) S += ','; p = false; cad(k.c_str()); S += ':';
    if (i.child()) { S += '['; for (unsigned long j = 0; j < i.child()->count(); ++j) { if (j) S += ','; props((*i.child())[j]); } S += ']'; } else if (i()) cad(i()->getStr().cstr()); else S += "null"; }
  S += '}';
}
static void ev(const char *n, const RVNGPropertyList &l) { S += '['; cad(n); S += ','; props(l); S += "]\n"; }
static void ev(const char *n) { S += "[\""; S += n; S += "\"]\n"; }
#define P(f) void f(const RVNGPropertyList &l) override { ev(#f, l); }
#define N(f) void f() override { ev(#f); }
struct G : RVNGTextInterface {
  P(setDocumentMetaData) P(startDocument) N(endDocument) P(definePageStyle) void defineEmbeddedFont(const RVNGPropertyList &) override {} P(openPageSpan) N(closePageSpan) int cab = 0; void openHeader(const RVNGPropertyList &l) override { ++cab; ev("openHeader", l); } void closeHeader() override { --cab; ev("closeHeader"); } void openFooter(const RVNGPropertyList &l) override { ++cab; ev("openFooter", l); } void closeFooter() override { --cab; ev("closeFooter"); }
  P(defineParagraphStyle) P(openParagraph) N(closeParagraph) P(defineCharacterStyle) P(openSpan) N(closeSpan) P(openLink) N(closeLink) P(defineSectionStyle) P(openSection) N(closeSection) N(insertTab) N(insertSpace)
  void insertText(const RVNGString &t) override { S += "[\"t\","; cad(t.cstr()); S += "]\n"; }
  N(insertLineBreak) P(insertField) P(openOrderedListLevel) P(openUnorderedListLevel) N(closeOrderedListLevel) N(closeUnorderedListLevel) P(openListElement) N(closeListElement) P(openFootnote) N(closeFootnote) P(openEndnote) N(closeEndnote) P(openComment) N(closeComment) P(openTextBox) N(closeTextBox)
  P(openTable) P(openTableRow) N(closeTableRow) P(openTableCell) N(closeTableCell) P(insertCoveredTableCell) N(closeTable) P(openFrame) N(closeFrame) P(insertEquation) P(openGroup) N(closeGroup) P(defineGraphicStyle) P(drawRectangle) P(drawEllipse) P(drawPolygon) P(drawPolyline) P(drawPath) P(drawConnector)
  void insertBinaryObject(const RVNGPropertyList &l) override { if (cab) { ev("imagenCab"); return; } // encabezado y pie se sustituyen por los de Trama
    std::string mt = l["librevenge:mime-type"] ? l["librevenge:mime-type"]->getStr().cstr() : ""; if (!l["office:binary-data"]) { ev("imagen", l); return; } RVNGBinaryData d(l["office:binary-data"]->getStr());
    if (mt == "image/x-wpg") { RVNGStringVector o; RVNGSVGDrawingGenerator g(o, ""); if (libwpg::WPGraphics::parse(d.getDataStream(), &g) && o.size() && !o[0].empty()) { S += "[\"svg\","; cad(o[0].cstr()); S += "]\n"; return; } ev("imagen", l); return; }
    S += "[\"bin\","; cad(mt.c_str()); S += ','; cad(d.getBase64Data().cstr()); S += "]\n";
  }
};
extern "C" {
// 0 bien, 1 no es WordPerfect, 2 tiene contraseña, 3 dañado
EMSCRIPTEN_KEEPALIVE int lee(const unsigned char *d, int n) {
  S.clear(); try { RVNGStringStream s(d, n); libwpd::WPDConfidence c = libwpd::WPDocument::isFileFormatSupported(&s);
    if (c == libwpd::WPD_CONFIDENCE_SUPPORTED_ENCRYPTION || c == libwpd::WPD_CONFIDENCE_UNSUPPORTED_ENCRYPTION) return 2; if (c != libwpd::WPD_CONFIDENCE_EXCELLENT) return 1;
    G g; return libwpd::WPDocument::parse(&s, &g, nullptr) == libwpd::WPD_OK ? 0 : 3; } catch (...) { return 3; }
}
EMSCRIPTEN_KEEPALIVE const char *texto() { return S.c_str(); }
EMSCRIPTEN_KEEPALIVE int largo() { return (int)S.size(); }
}
