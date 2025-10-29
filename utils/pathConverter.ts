// utils/pathConverter.ts

/**
 * Converts a JSON path string into the format used for node IDs.
 * @param path - JSON path string (e.g., "$.user.address" or "items[0].name")
 * @returns Node ID in the format "root-user-address" or "root-items-[0]-name"
 * 
 * @example
 * convertPathToNodeId("$.user.address") // "root-user-address"
 * convertPathToNodeId("items[0].name") // "root-items-[0]-name"
 * convertPathToNodeId("$") // "root"
 */
export function convertPathToNodeId(path: string): string {
  if (path === "$" || path === "Root" || path === "root") {
    return "root";
  }
  
  let formattedPath = path;
  if (formattedPath.startsWith("$.")) {
    formattedPath = formattedPath.substring(2);
  }
  
  // Replace . with - and [index] with -[index]
  // Must replace array syntax first, then dots.
  formattedPath = formattedPath
    .replace(/\[(\d+)\]/g, "-[$1]") // items[0] -> items-[0]
    .replace(/\./g, "-"); // user.name -> user-name

  // Handle edge case where path might start with [
  if (formattedPath.startsWith("-[")) { // e.g., [0].name
    formattedPath = formattedPath.substring(1); // [0]-name
  }
  
  return `root-${formattedPath}`;
}

