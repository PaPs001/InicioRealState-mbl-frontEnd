export type GeneratedTemplateImage = {
    filename: string;
    byteLength: number;
    contentType: string;
    localUri: string;
};

export type templateList = {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    parameters: string[];
    isDefault: boolean;
}
