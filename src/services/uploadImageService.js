import { supabase } from "../../lib/supabase";

export const uploadImageService = async (imagUri, isProfilePict = true) => {
    const timestamp = Date.now();
    const response = await fetch(imagUri);
    const arrayBuffer = await response.arrayBuffer();

    const fileType = response._bodyInit.type.split("/")[1];
    const fileName = `private/${timestamp}.${fileType}`;

    const scheme = isProfilePict ? 'foto_profile' : 'bukti_pengiriman';

    const { error } = await supabase.storage
        .from(scheme)
        .upload(fileName, arrayBuffer, {
            contentType: `image/${fileType}`,
            upsert: true
        })

    if (error) {
        console.log(error);
        return null;
    }

    const { data } = supabase.storage
        .from(scheme)
        .getPublicUrl(fileName);

    return data.publicUrl;
}