import app from "./app";
import dotenv from "dotenv";

dotenv.config();

const port = process.env.PORT ?? 8000;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
