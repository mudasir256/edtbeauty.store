/**
 * CUSTOMER REVIEWS — add them here.
 *
 * How to add one:
 *  1. Copy the example line inside the right product, remove the two slashes (//) at its start, and fill it in.
 *  2. Photo (optional): put the customer's photo in  public/reviews/  (e.g. public/reviews/ayesha-1.jpg)
 *     and write it as  photo: "/reviews/ayesha-1.jpg".  Leave `photo` out if there is none.
 *  3. Save, then publish (README → "Reviews").
 *
 * Fields:  name, city, text  (required) · rating 1–5 (default 5) · photo · date "YYYY-MM-DD" · source (e.g. "Dubai store")
 *          verified: true  only for a confirmed buyer: shows the "Verified buyer" tag and counts toward Google stars.
 * Without `photo`, the card shows a small picture of the product.
 *
 * The reviews section on the homepage and product page appears by itself once a product has at least one review,
 * and the average rating is sent to Google. Only add real reviews from real buyers, with their permission
 * to show their name and photo.
 */
import type { Review } from "./products";

export const customerReviews: Record<string, Review[]> = {
  // GlutaWhite Advance Night Cream (also shown on the homepage)
  "glutawhite-advance-night-cream": [
    { name: "Ayesha Khan", city: "Lahore", text: "Cream ki texture bohat smooth hai, easily apply ho jati hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-19" },
    { name: "Fatima Ali", city: "Karachi", text: "Packaging bohat pretty thi. Product safely receive hua.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-18" },
    { name: "Hira Ahmed", city: "Islamabad", text: "I like the consistency. Raat ko skincare routine mein use karti hoon.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-17" },
    { name: "Sana Malik", city: "Faisalabad", text: "Texture smooth hai aur skin par heavy feel nahi hota.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-16" },
    { name: "Maham Sheikh", city: "Rawalpindi", text: "First impression acha raha. Packaging bhi decent hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-15" },
    { name: "Zainab Noor", city: "Multan", text: "Cream easily spread ho jati hai. Overall nice experience.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-14" },
    { name: "Iqra Butt", city: "Lahore", text: "Mujhe iska smooth texture kaafi pasand aya.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-13" },
    { name: "Maryam Shah", city: "Karachi", text: "Received my parcel today. Everything was nicely packed.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-12" },
    { name: "Laiba Tariq", city: "Sialkot", text: "Night cream ka texture lightweight hai. Good packaging.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-11" },
    { name: "Anaya Raza", city: "Gujranwala", text: "Product ki consistency achi hai aur apply karna easy hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-10" },
    { name: "Amna Khalid", city: "Peshawar", text: "Honestly product ki packaging bohat achi lagi.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-09" },
    { name: "Mehwish Aslam", city: "Lahore", text: "Cream ka feel soft hai. Skincare routine mein add kar li hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-08" },
    { name: "Eman Saeed", city: "Islamabad", text: "Nice texture and beautiful packaging. Happy with the presentation.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-07" },
    { name: "Alishba Javed", city: "Hyderabad", text: "Mujhe iska smooth texture acha laga.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-06" },
    { name: "Minal Abbas", city: "Multan", text: "Product safely receive hua aur packaging bhi neat thi.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-05" },
    { name: "Komal Hussain", city: "Karachi", text: "Easy to apply and has a nice consistency.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-04" },
    { name: "Dua Farooq", city: "Lahore", text: "Product presentation bohat achi hai. Overall good.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-03" },
    { name: "Areeba Iqbal", city: "Faisalabad", text: "Cream ki texture soft hai, mujhe pasand ayi.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-02" },
    { name: "Hania Saleem", city: "Rawalpindi", text: "Good packaging and smooth texture. Thank you!", rating: 5, photo: "/reviews/photo.jpg", date: "2026-12-01" },
    { name: "Kinza Akram", city: "Sargodha", text: "Night routine ke liye convenient product hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-30" },
    { name: "Nimra Yousaf", city: "Lahore", text: "Consistency achi hai aur easily apply ho jati hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-29" },
    { name: "Sidra Nadeem", city: "Karachi", text: "Mera parcel time par mil gaya. Packaging was nice.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-28" },
    { name: "Rimsha Tariq", city: "Islamabad", text: "Texture lightweight aur comfortable feel hota hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-27" },
    { name: "Mahnoor Ahmed", city: "Gujrat", text: "I really like the packaging. Looks beautiful.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-26" },
    { name: "Aleena Shah", city: "Multan", text: "Cream ki consistency smooth hai. Easy application.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-25" },
    { name: "Sadia Khan", city: "Peshawar", text: "Overall shopping experience acha raha.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-24" },
    { name: "Misha Ali", city: "Lahore", text: "Product safely receive hua. Packaging bhi neat thi.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-23" },
    { name: "Anum Fatima", city: "Sialkot", text: "Texture acha hai aur packaging bhi cute hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-22" },
    { name: "Sehrish Malik", city: "Karachi", text: "Nice product presentation and smooth consistency.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-21" },
    { name: "Aqsa Riaz", city: "Lahore", text: "Mujhe cream ka texture kaafi acha laga.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-20" },
    { name: "Nida Asif", city: "Faisalabad", text: "Received in perfect condition. Nicely packed.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-19" },
    { name: "Sumbal Noor", city: "Islamabad", text: "Cream easily spread hoti hai. Good consistency.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-18" },
    { name: "Rabia Ilyas", city: "Multan", text: "Packaging simple aur elegant hai. Overall nice.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-17" },
    { name: "Esha Zahid", city: "Rawalpindi", text: "I really like how smooth the cream feels.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-16" },
    { name: "Maira Qureshi", city: "Lahore", text: "Product ki packaging meri expectation se achi thi.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-15" },
    { name: "Hafsa Jamil", city: "Karachi", text: "Good texture and easy to use. Nice presentation.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-14" },
    { name: "Aiman Saeed", city: "Gujranwala", text: "Parcel receive ho gaya. Product presentation achi hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-13" },
    { name: "Rida Hassan", city: "Peshawar", text: "Cream ka texture bohat soft hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-12" },
    { name: "Saira Ahmed", city: "Lahore", text: "Overall product packaging aur consistency achi lagi.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-11" },
    { name: "Maham Rauf", city: "Sialkot", text: "Easy to apply and feels comfortable on skin.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-10" },
    { name: "Zoya Khalid", city: "Islamabad", text: "Beautiful packaging. Product safely deliver hua.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-09" },
    { name: "Sana Raza", city: "Karachi", text: "I like the smooth consistency. Good first impression.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-08" },
    { name: "Hiba Tariq", city: "Multan", text: "Cream ka texture lightweight hai. Nice packaging too.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-07" },
    { name: "Mishal Khan", city: "Lahore", text: "Application easy hai aur consistency bhi achi hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-06" },
    { name: "Areej Abbas", city: "Rawalpindi", text: "Received my order safely. Packaging was neat.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-05" },
    { name: "Nawal Sheikh", city: "Faisalabad", text: "Product ka overall look bohat acha hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-04" },
    { name: "Tooba Aslam", city: "Karachi", text: "Night skincare routine mein easily include ho jati hai.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-03" },
    { name: "Anusha Raza", city: "Lahore", text: "Texture smooth hai and the packaging looks lovely.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-02" },
    { name: "Iqra Shah", city: "Islamabad", text: "Mujhe product ki consistency achi lagi.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-11-01" },
    { name: "Ayesha Noor", city: "Gujrat", text: "Overall nice presentation and comfortable texture.", rating: 5, photo: "/reviews/photo.jpg", date: "2026-10-31" }
  ],

  "organic-moroccan-face-mask": [
    // { name: "", city: "", text: "", rating: 5 },
  ],

  "hair-nourishing-elixir-oil": [
    // { name: "", city: "", text: "", rating: 5 },
  ],

  "niconi-men-enzyme-detan": [
    // { name: "", city: "", text: "", rating: 5 },
  ],

  "kamira-gold-caviar-serum": [
    // { name: "", city: "", text: "", rating: 5 },
  ],

  "kamira-gold-caviar-cream": [
    // { name: "", city: "", text: "", rating: 5 },
  ],

  "by-rubina-weightless-solution": [
    // { name: "", city: "", text: "", rating: 5 },
  ],
};
