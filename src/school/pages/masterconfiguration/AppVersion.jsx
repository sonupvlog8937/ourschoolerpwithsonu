import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "APP VERSION",
  fields: [
    field("platform", "Platform", {
      type: "select",
      required: true,
      options: ["Android", "iOS", "Web"],
    }),
    field("minSupported", "Min Supported Version", { required: true }),
    field("latest", "Latest Version", { required: true }),
    field("forceUpdate", "Force Update", { boolean: true }),
    field("releaseNotes", "Release Notes", { multiline: true }),
    field("downloadUrl", "Download / Store URL"),
    field("title", "Title"),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("platform", "Platform"),
    field("minSupported", "Min"),
    field("latest", "Latest"),
    field("forceUpdate", "Force"),
    field("title", "Title"),
    field("downloadUrl", "Store URL"),
  ],
};

export default function AppVersion() { return <MasterConfiguration fixedModule="app-version" config={config} />; }
