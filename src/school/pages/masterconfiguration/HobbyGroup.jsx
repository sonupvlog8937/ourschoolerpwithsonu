import MasterConfiguration from "./MasterConfiguration";
import { simple } from "./configHelpers";

const config = simple("SCHOOL GROUP", "Group Name");

export default function HobbyGroup() { return <MasterConfiguration fixedModule="hobby-group" config={config} />; }
