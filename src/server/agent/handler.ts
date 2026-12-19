import { nodeHandler } from "@bdbrown4/agentgate";
import { gateway } from "~/server/agent/gateway";

// The Pages Router passes the raw request stream to getServerSideProps.
export { gateway };
export default nodeHandler(gateway);
