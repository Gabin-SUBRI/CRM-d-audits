const fs = require("fs");
const path = require("path");

const regular = fs.readFileSync(
  path.join("fonts", "Roboto-VariableFont_wdth,wght.ttf"),
);
const bold = fs.readFileSync(
  path.join("fonts", "Roboto-VariableFont_wdth,wght.ttf"),
);

const regularB64 = regular.toString("base64");
const boldB64 = bold.toString("base64");

let content = "";
content += 'window.RobotoRegular = "' + regularB64 + '";\n';
content += 'window.RobotoBold = "' + boldB64 + '";\n';

fs.writeFileSync(path.join("public", "fonts.js"), content);
console.log("Polices converties avec succes !");
