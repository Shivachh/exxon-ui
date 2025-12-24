import {
  ContextMappings,
  HierarchicalOption,
  SessionContext,
  SessionContextLevel,
} from "../data/contexts";
import { Folder } from "../data/folders";

function toMap(obj?: SessionContextLevel): Record<string, string> {
  return obj ? { [obj.Code]: obj.Description } : {};
}

function toArrayMap(arr?: SessionContextLevel[]): Record<string, string> {
  return (arr || []).reduce((map, { Code, Description }) => {
    map[Code] = Description;
    return map;
  }, {} as Record<string, string>);
}

export function mapSessionContextToMappings(
  context?: SessionContext | null
): ContextMappings {
  const fallbackName = (item: SessionContextLevel) =>
    "Name" in item && item.Name ? item.Name : item.Description;

  return {
    PBSLevel1: context?.PBSLevel1
      ? { ...context.PBSLevel1, Name: fallbackName(context.PBSLevel1) }
      : undefined,
    PBSLevel2: context?.PBSLevel2
      ? { ...context.PBSLevel2, Name: fallbackName(context.PBSLevel2) }
      : undefined,
    SABLevel1: context?.SABLevel1
      ? { ...context.SABLevel1, Name: fallbackName(context.SABLevel1) }
      : undefined,
    SABLevel2: context?.SABLevel2
      ? { ...context.SABLevel2, Name: fallbackName(context.SABLevel2) }
      : undefined,
    ECLevel1: (context?.ECLevel1 || []).map((ec) => ({
      ...ec,
      Name: fallbackName(ec),
    })),
    ECLevel2: (context?.ECLevel2 || []).map((ec) => ({
      ...ec,
      Name: fallbackName(ec),
    })),
  };
}

export const resolveECNames = (
  codes: string[],
  tree: HierarchicalOption[]
): string[] => {
  return codes
    .map((code) => {
      const match = tree.find((item) => String(item.code) === code);
      return match?.name || code;
    })
    .filter(Boolean);
};

export const generateContextTags = (
  folder: Folder,
  maps: ContextMappings,
  equipmentTree: HierarchicalOption[]
): string[] => {
  const tags: string[] = [];

  if (folder.projectName) tags.push(`Project: ${folder.projectName}`);
  if (folder.location) tags.push(`Location: ${folder.location}`);

  if (maps.PBSLevel1 || maps.PBSLevel2) {
    const pbsTags = [maps.PBSLevel1?.Name, maps.PBSLevel2?.Name]
      .filter(Boolean)
      .map((tag) => tag?.replace(/equipment class|classes/gi, "").trim()) 
      .join(" | ");
    if (pbsTags) tags.push(`PBS: ${pbsTags}`);
  }

  if (folder.projectType) tags.push(`Type: ${folder.projectType}`);
  if (folder.emcapsStage) tags.push(`Stage: ${folder.emcapsStage}`);

  if (maps.SABLevel1 || maps.SABLevel2) {
    const sabTags = [maps.SABLevel1?.Name, maps.SABLevel2?.Name]
      .filter(Boolean)
      .map((tag) => tag?.replace(/equipment class|classes/gi, "").trim()) 
      .join(" | ");
    if (sabTags) tags.push(`SAB: ${sabTags}`);
  }

  if (folder.ecLevel1 && folder.ecLevel1.length > 0) {
    const names = resolveECNames(folder.ecLevel1, equipmentTree);
    if (names.length) {
      tags.push(`Equip Level 1: ${names.join(", ")}`);
    }
  }

  if (folder.ecLevel2 && folder.ecLevel2.length > 0) {
    const allChildren = equipmentTree.flatMap((t) => t.children || []);
    const names = resolveECNames(folder.ecLevel2, allChildren);
    if (names.length) {
      tags.push(`Equip Level 2: ${names.join(", ")}`);
    }
  }

  return tags;
};
