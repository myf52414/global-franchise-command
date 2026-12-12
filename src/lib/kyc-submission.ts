import { supabase } from "@/integrations/supabase/client";
import { saveKycDocuments } from "./api.functions";

export type KycUploadFile = {
  file: File;
  kind: string;
};

export async function submitKycFiles(input: {
  franchiseId: string;
  franchise: string;
  submittedBy: string;
  docs: KycUploadFile[];
}) {
  const uploadedPaths: string[] = [];

  try {
    const documents = [];
    for (const { file, kind } of input.docs) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 160);
      const path = `${input.franchiseId}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage.from("kyc-documents").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) throw new Error(error.message);
      uploadedPaths.push(path);
      documents.push({
        name: file.name,
        category: "kyc" as const,
        kind,
        franchiseId: input.franchiseId,
        franchise: input.franchise,
        targetId: input.franchiseId,
        targetLabel: input.franchise,
        size: file.size,
        contentType: file.type,
        storagePath: path,
      });
    }

    await saveKycDocuments({
      data: {
        franchiseId: input.franchiseId,
        franchise: input.franchise,
        submittedBy: input.submittedBy,
        documents,
      },
    });
  } catch (error) {
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("kyc-documents").remove(uploadedPaths);
    }
    throw error;
  }
}