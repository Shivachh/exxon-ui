export function cleanJsonString(jsonStr: any) {
  function ckQuotes(str: any) {
    str = str.replaceAll('\\\\"', '\\"');

    // str = str.replaceAll( '\n', '\x02');
    let quotes = str.split('"');
    let qparse = [];
    for (let i = 0; i < quotes.length - 1; i++) {
      let q = quotes[i + 1].match(/[ \t\x02]*(.)/);
      let escaped = quotes[i].endsWith("\\");
      qparse.push({ i, next: q[1], escaped, level: 0 });
    }

    let level = 0;
    // console.log( 'QPARSE', qparse );
    for (let q of qparse) {
      if (q.escaped) continue;

      if (level) {
        if (q.i & 1 && ":}],".includes(q.next)) {
          level--;
        } else {
          // console.log( 'ADDQUOTE', q  );
          quotes[q.i] += "\\";
        }
      } else {
        if (!(q.i & 1)) {
          level++;
        }
      }
      q.level = level;
    }
    str = quotes.join('"');
    // str = str.replaceAll( '\x02', '\n');
    return str;
  }

  if (jsonStr.startsWith("{{") && jsonStr.endsWith("}}")) {
    jsonStr = jsonStr.slice(1, -1);
  }
  // Remove trailing commas before closing braces/brackets
  let cleanedStr = jsonStr.replace(/,\s*([}\]])/g, "$1");

  // Replace single quotes around values with double quotes
  // cleanedStr = cleanedStr.replace(/":\s*'/g, '": "');
  // cleanedStr = cleanedStr.replace(/'\s*([}\],])/g, '"$1');

  // Ensure inner double quotes are correctly escaped
  cleanedStr = cleanedStr.replace(/\(\\"/g, '(\\"');
  cleanedStr = cleanedStr.replace(/(\")\)/g, '")');

  // Ensure backslashes are correctly escaped
  cleanedStr = cleanedStr.replace(/\\/g, "\\\\");

  // clean strings that are broken with new lines
  cleanedStr = cleanedStr.replaceAll("\n", "\x02");

  /// find quotes that dont seem to belong to a string
  cleanedStr = ckQuotes(cleanedStr);

  const sreg = /(["'])(.*?)(?<!\\)\1/g;
  let strings = cleanedStr.match(sreg);
  for (let s of strings) {
    cleanedStr = cleanedStr.replace(s, s.replaceAll("\x02", "\\n"));
  }
  cleanedStr = cleanedStr.replaceAll("\x02", "\n");

  // console.log( 'CLEANED', cleanedStr );
  return cleanedStr;
}

export function checkFirstBracket(inputString: any): any {
  try {
    const firstBrace: any = inputString.indexOf("{");
    const firstBracket: any = inputString.indexOf("[");
    if (
      firstBrace !== -1 &&
      (firstBracket === -1 || firstBrace < firstBracket)
    ) {
      return ["{[", "]}"];
    } else if (firstBracket !== -1) {
      return ["{[", "]}"];
    } else {
      throw new Error("No matching braces or brackets found");
    }
  } catch (e) {
    return null;
  }
}

export function returnParsedOutput(extractedString: any): any {
  let parsedOutput: any;
  try {
    parsedOutput = JSON.parse(extractedString);
  } catch (err1) {
    try {
      parsedOutput = eval("(" + extractedString + ")");
    } catch (err2) {
      throw new Error("Failed to parse JSON");
    }
  }
  return parsedOutput;
}

export function extractAndParseMultipleJson(
  inputString: any,
  flags?: any
): any[] {
  const output: any[] = [];
  try {
    if (typeof inputString !== "string") {
      inputString = String(inputString);
    }
    const matchChar: any = checkFirstBracket(inputString);
    let stack: any[] = [];
    let startIndex: any = null;
    const close: any = { "{": "}", "[": "]" };
    if (matchChar) {
      while (true) {
        stack = [];
        startIndex = null;
        let found: any = false;
        for (let i: any = 0; i < inputString.length; i++) {
          const char: any = inputString[i];
          if (matchChar[0].includes(char)) {
            if (stack.length === 0) {
              startIndex = i;
            }
            stack.push(close[char]);
          } else if (stack.length && char === stack[stack.length - 1]) {
            stack.pop();
            if (stack.length === 0) {
              output.push(inputString.slice(0, startIndex ?? 0));
              const extractedString: any = inputString.slice(
                startIndex ?? 0,
                i + 1
              );
              inputString = inputString.slice(i + 1);
              try {
                output.push(returnParsedOutput(extractedString));
                found = true;
                break;
              } catch {
                try {
                  const cleanExtractedString: any =
                    cleanJsonString(extractedString);
                  const ccc: any = returnParsedOutput(cleanExtractedString);
                  output.push(ccc);
                  found = true;
                  break;
                } catch (e) {
                  output.push(extractedString);
                  found = true;
                  break;
                }
              }
            }
          }
        }
        if (!found) break;
      }
    }
    if (stack.length > 0) {
      const preString: any = inputString.slice(0, startIndex ?? 0);
      let extractedString: any = inputString.slice(startIndex ?? 0);
      let max = 100;
      while (extractedString.length && max-- > 0) {
        const append: any[] = [];
        const nquotes: any = (extractedString.match(/(?<!\\)"/g) || []).length;
        if (nquotes % 2 !== 0) append.push('"');
        append.push(...stack.reverse());
        const tryCloseJson: any = extractedString + append.join("");
        try {
          const cleanTry: any = cleanJsonString(tryCloseJson);
          const clearTest: any = returnParsedOutput(cleanTry);
          output.push(preString);
          output.push(clearTest);
          return output;
        } catch (e) {
          // extractedString += append.join("");
          // console.log("error-----", e);
        }
        extractedString = extractedString.slice(0, -1);
      }
    }
    output.push(inputString);
  } catch (e) {
    // console.error(`Error parsing dictionary: ${(e as Error).message}`);
  }
  return output;
}

export function extractJsonObject(inputString: any): any {
  const output: any = extractAndParseMultipleJson(inputString).filter(
    (x: any) => typeof x === "object"
  );
  if (output.length) return output[0];
  return null;
}
