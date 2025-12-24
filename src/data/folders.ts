export interface Folder {
  id: string;
  name: string;
  userId: string;
  projectName: string;
  location: string;
  pbsLevel1: string;
  pbsLevel2: string;
  sabLevel1: number;
  sabLevel2: number;
  ecLevel1: string[];
  ecLevel2: string[];
  projectType: string;
  emcapsStage: string;
  createdAt: string;
  modifiedAt: string;
}
