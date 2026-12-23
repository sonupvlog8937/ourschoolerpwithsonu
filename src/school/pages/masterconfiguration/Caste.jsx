import MasterConfiguration from "./MasterConfiguration";
import { simple } from "./configHelpers";

const config = simple("CATEGORY", "Category");

export default function Caste() { return <MasterConfiguration fixedModule="caste" config={config} />; }
