import { app } from "./app";
import { env } from "./config/env";

app.listen(env.PORT, () => {
  // Keep startup logging minimal and explicit.
  // eslint-disable-next-line no-console
  console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
});
