import MasterConfiguration from "./MasterConfiguration";
import { simple } from "./configHelpers";

const config = simple("HOUSE NAME", "House Name");

export default function HouseName() { return <MasterConfiguration fixedModule="house-name" config={config} />; }
