import {ActionTree} from "vuex";
import {DB} from "@/main";
import firebase from "firebase/app";
import "firebase/firestore";


export interface IimageGalleryInput {
    imageGallery: string[];
    title: string;
}

export type IimageGalleryRecord = {
    id: string;
    title: string;
    created?: firebase.firestore.Timestamp | Date | string;
} & (
    | { images: string[]; imageGallery?: string[] }
    | { images?: string[]; imageGallery: string[] }
);

interface ImageGalleryState{
    imageGallery: IimageGalleryRecord | null
}


export const state:ImageGalleryState = {
    imageGallery: null,
};

export const enum actionStringImageGallery{
    POST_GALLERY_SLIDER = 'postGallerySlider',
    GET_GALLERY_SLIDER = 'getGallerySlider',
    GET_GALLERY_BY_ID = 'getGalleryById'
}

export const actions: ActionTree<ImageGalleryState, any> = {

    postGallerySlider({commit, dispatch}, newImageGallery: IimageGalleryInput): Promise<void> {

        const currentDate = new Date();
        const newObj = {images: newImageGallery.imageGallery, title: newImageGallery.title, created:currentDate}

        return new Promise((resolve, reject) => {

            console.log("inside prom", newObj)


            DB.collection("imageGallery").doc().set(newObj).then((res: any) => {
                resolve(res);
                dispatch(actionStringImageGallery.GET_GALLERY_SLIDER);
            }).catch((err: any) => {
                console.log(err);
                reject(err);
            })
        })
    },
    getGallerySlider({ commit }): Promise<IimageGalleryRecord[]> {
        return new Promise((resolve, reject) => {
            const imageGallery: IimageGalleryRecord[] = [];

            DB.collection("imageGallery")
                .get()
                .then((snapshot) => {
                    snapshot.forEach((doc) => {
                        const gallery = {
                            id: doc.id, // Add the document ID to the gallery object
                            ...doc.data(),
                        } as IimageGalleryRecord;
                        imageGallery.push(gallery);
                    });

                    resolve(imageGallery);
                })
                .catch((err) => {
                    reject(err);
                });
        });
    },
    getGalleryById({ commit }, galleryId): Promise<IimageGalleryRecord> {
        console.log("GL ID", galleryId)
        return new Promise((resolve, reject) => {
            DB.collection("imageGallery")
                .doc(galleryId)
                .get()
                .then((doc) => {
                    if (doc.exists) {
                        const gallery = {
                            id: doc.id,
                            ...doc.data(),
                        } as IimageGalleryRecord;
                        resolve(gallery);
                    } else {
                        reject(new Error("Gallery not found"));
                    }
                })
                .catch((err) => {
                    reject(err);
                });
        });
    },

}

export const imageGallery = {
    actions,
    state
};
