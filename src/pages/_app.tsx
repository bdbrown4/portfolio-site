import { type AppType } from "next/app";
import Script from "next/script";

import { api } from "~/utils/api";

import "~/styles/globals.css";

const MyApp: AppType = ({ Component, pageProps }) => {
  return (
    <>
      <Script src="/crypto-web-component.js" strategy="afterInteractive" />
      <Component {...pageProps} />
    </>
  );
};

export default api.withTRPC(MyApp);
