const userName: string = "Krishna";
const age: number = 24;
const isDeveloper: boolean = true;

let a; // by default any le lega  jisko ham kabhi use nahi karege
let bottle: string;

// bottle = 5     error
bottle = "water bottel";

// ! infrence  => jab ts aapne aap samjhe ki kon saa value store karna hai
let score = 5;
score = 7;
// score = "five"    // error kyu ki line15 me ham pehli baar number diye tab hi disiide hoo gaya ki score ki value hamesa hi number hi rahega

//  ! anotation   => jab ham khud bataye ki koi valie kaise store hogi
let water: string;
water = "payjal";
// water = 5      error  kyu ki yeha string store hoga hamne pehle hi bata diya hai

//  Array
let studentName = ["krishna", "aditi"];
let vegitableNAme: string[] = ["potato", "tomato"];
// let vegitableNAme : string[] = ["potato", "tomato" , 5]     //its show error because this array only accept string value inside array

let product: string[] | number[]; // yaa too value number hoo yaa string mix nahi chalega
product = ["bottle", "computer"];
// product = ["bottle", "computer", 5]    yaa too sarri value string hoo yaa too saari value number hoo

let car: Array<string | number> = ["kia", 5, 7, "oddi"];
let teamM: readonly string[] = ["krishna", "devendra "];

// tuple => jaha per array kaa length fix hoo
let remot: [number, number, string, boolean] = [5, 7, "haier", true];
remot.push(5); // worng because value is fixed size jayada value enter nahi kar sakte hai
// let remot : [number,number,string,boolean] = [5,"water","haier",true]

// object

let courseAdmin: {
  name: "krishna";
  age: 20;
  student: true;
};

let coursePerson: {
  name: string;
  age: Number;
  student: boolean;
  offsinal?: Number; //matlab ye value do yaa mat do chalega yeha per undefine ho jayega
  readonly email: string; // issme changes nahi kar sakte only readable hai
};

coursePerson = {
  name: "krishna ",
  age: 5,
  // student:"krishna"    // error because yeha per ham boolean store karna hai ,
  student: true,
  // team:"hhh"    // error because hamne issko pehle se bataya nahi hai ki jitna define karte hai utna hi le sakte hai naa jayada naa kam ,
  email: "krishnacodes17@gmail.com",
};

//  object
const user: {
  name: string;
  age: number;
  email: string;
} = {
  name: "Krishna",
  age: 24,
  email: "krishna@example.com",
};

//  type aliases
type Animals = {
  //types create karte time hamesa yaad rakho first latter capital hona chaiye pascal cases
  name: string;
  years: number;
  male: boolean;
};

let animals: Animals = {
  name: "cow",
  years: 2025,
  male: true,
};


// animals = {
//     name:"cow",
//     years:2025,
//     male:true
// }
