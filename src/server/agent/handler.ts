import { nodeHandler } from "@bdbrown4/agentgate";
import { gateway } from "~/server/agent/gateway";

// The agentgate node adapter reads the raw request stream, so each page that
// uses it disables Next's body parser (see `config` in the page files).
export default nodeHandler(gateway);
