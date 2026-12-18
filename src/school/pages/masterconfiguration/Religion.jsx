import MasterConfiguration from "./MasterConfiguration";
import { simple } from "./configHelpers";

const config = simple("RELIGION NAME", "Religion Name");

export default function Religion() { return <MasterConfiguration fixedModule="religion" config={config} />; }
