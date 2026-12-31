// WordPerfect no usa ZIP: esta parte de librevenge se sustituye para no necesitar zlib
#include <string>
#include <vector>
#include "RVNGZipStream.h"
namespace librevenge { bool RVNGZipStream::isZipFile(RVNGInputStream *) { return false; } std::vector<std::string> RVNGZipStream::getSubStreamNamesList(RVNGInputStream *) { return {}; } RVNGInputStream *RVNGZipStream::getSubstream(RVNGInputStream *, const char *) { return nullptr; } }
