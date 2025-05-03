import app from "./app";
import { config } from "./config/config";

const port = config.port ?? 8000;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
