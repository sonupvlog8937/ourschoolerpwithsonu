import MasterConfiguration from "./MasterConfiguration";
import { simple } from "./configHelpers";

const config = simple("DISABILITIES", "Disability");

export default function Disabilities() { return <MasterConfiguration fixedModule="disabilities" config={config} />; }
