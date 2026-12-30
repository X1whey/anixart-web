import fs from "node:fs";
const src = fs.readFileSync("out/index.html", "utf8");
const script =
  '<script>(function(){var b="/anixart-web";var p=location.pathname;if(p.indexOf(b)===0)p=p.slice(b.length);var m=p.match(/^\\/watch\\/(\\d+)\\/(\\d+)\\/(\\d+)\\/?$/);if(m){location.replace(b+"/watch/0/0/0/?r="+m[1]+"&s="+m[2]+"&p="+m[3]);}})();</script>';
fs.writeFileSync("out/404.html", src.replace("</head>", script + "</head>"));
