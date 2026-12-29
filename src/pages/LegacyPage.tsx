import { Navigate, useParams } from "react-router-dom";
import NotFound from "./NotFound";

// The old website used static HTML frames. Preserve the most useful bookmarked URLs.
const legacy: Record<string,string> = {
  "__tanndalsvallen.html":"/om-oss",
  "boende.html":"/stugor",
  "lillhamra.html":"/stuga/lillhamra",
  "storstugan.html":"/stuga/storstugan",
  "rodfjallet.html":"/stuga/rodfjallet",
  "timmerstugan.html":"/stuga/timmerstugan",
  "algen.html":"/stuga/algen",
  "berget.html":"/stuga/berget",
  "hamrastugan.html":"/stuga/hamrastugan",
  "skoterstugan.html":"/stuga/skoterstugan",
  "utsikten.html":"/stuga/utsikten",
  "gruppboende.html":"/gruppboende",
  "husvagnsplatser.html":"/husvagnsplatser",
  "aktiviteter.html":"/aktiviteter",
  "utforsakning.html":"/aktiviteter/utforsakning",
  "liftstugan.html":"/aktiviteter/liftstugan",
  "langdskidakning.html":"/aktiviteter/langdskidakning",
  "snoskoter.html":"/aktiviteter/snoskoter",
  "leka_eller_grilla.html":"/aktiviteter/familj",
  "sommar.html":"/aktiviteter/sommar",
  "fiske.html":"/aktiviteter/fiske",
  "vagbeskrivning.html":"/hitta-hit",
  "vader___vaglag.html":"/vader-vaglag",
  "tanndalskortet.html":"/aktiviteter/utforsakning",
  "skoterledskarta.html":"/aktiviteter/snoskoter",
};
const LegacyPage = () => {
  const { legacyFile } = useParams();
  const to = legacyFile ? legacy[legacyFile] : undefined;
  return to ? <Navigate to={to} replace/> : <NotFound/>;
};
export default LegacyPage;
