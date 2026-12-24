import type { User } from "@/lib/types/user";

export type TemplateUser = Partial<Pick<User, "name" | "email" | "phone" | "country">> & {
    profile?: string;
};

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
    html: string;
    css: string;
}
