import fs from "node:fs";
const src = fs.readFileSync("out/index.html", "utf8");
const script = '<script>(function(){var b="/anixart-web";var p=location.pathname;if(p.indexOf(b)===0)p=p.slice(b.length);var m=p.match(/^\\/watch\\/(\\d+)\\/\\d+\\/\\d+\\/?$/);if(m){location.replace(b+"/release/"+m[1]+"/");return;}})();</script>';
fs.writeFileSync("out/404.html", src.replace("</head>", script + "</head>"));
