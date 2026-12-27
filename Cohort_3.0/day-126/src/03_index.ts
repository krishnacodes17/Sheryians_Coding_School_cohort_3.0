// interface 

interface User {
    id: number,
    name:string,
    email:string
}

interface User{  // yeha seme name ka interface banaye hai too sab ek hi interfce me count hoga 
    mobileNo:number,
    age:string
}

let user:User 




// unknown   => yeha ham unknown isliye rakhet hai kabhi kabhi hamko ye nahi pata kya anae wala hai data me tab ye rakhte hai 
let data :unknown = JSON.parse('{"status":"ok"}')

if(typeof data == "object" && data !== null && "status" in  data)
    data.status


//  const 
let waterDrink = {
    _id:"1",
    name:"pile"
} as const          // yeha per const ki wajh se isske andar ke koi bhi value changes nahi hogi 



//  Enum  => sets of constant 

enum Role {
    Admin = "admin",
    Manager = "manager",
    Employe = "employ"
}

Role.Admin  



//   generics 

function getFirstElemnt <T>(arr:T[]) : T| undefined{
    return arr[0]
}

let firstName = getFirstElemnt(["krishna", "vishal"])


