// functions 

// function add(a, b) {
//   return a + b;
// }

// console.log(add("10", 20));   // output "1020"  jo ki glat hai 


function add (a:number , b: number){
    return a +  b
}

console.log(add(5,5))


function fullName (firstName:string , lastName: string) : string{        // : ke baad wala string ye batata hai ki ye function jo return karega oo sirf string hi rahega 
    return firstName +  " - " + lastName
}

console.log(fullName("krishna","gupta"))


type User = {
    _id:number,
    name:string,
    email:string,
}


//  void , never 
function greetUser (user:User) : void {    // jab koi function kuch return naa kare tab void kaa use karte hai  aur never kaa use tab karte hai jab function me kuch error aa sakte hai 
    let {name,email} = user
     console.log(`hello ${user.name} welcome to our typescript learning journey your email is ${email} `)
}

console.log(greetUser({_id:223 , name:"krishna" , email:"krishna@gmail .com "}))


//  functional optional parameter   => optinal jitne value hota hai oo sab last me hi hote hai aage ke side me only jinka type hai oo rahega usske baad optional parameter 

function optinalParameter (a:number , b: number = 5 , c ?: number ) : number {
    return a + b
}
console.log("optional Paramaeter eg : ", optinalParameter(5))



// rest parameter 
function restParameter(...num : number[]) : number {
    return num.reduce((acc,curr) => acc +curr , 0)
}

console.log( console.log("rest parameter eg : " , restParameter(5,8,6,7,6,)) )




//  union  => ye keha hai ki ek variable ke multiple data type joo sakta hai 

type passwordofLocker =  string | number

function lockerPAssword (password:passwordofLocker) {
    if(typeof  lockerPAssword === "string"){
        console.log("lockpassord is string ")
    }
    else 
        console.log("number ")
}


// union of literal type => ye kehta hai ki give value me se koi ek de sakte hai usske alwa kuch nahi 

type httpMethod = "Get" | "Post" | "Put" | "Delete" 

let reqMethod : httpMethod

// reqMethod = "Get"
// reqMethod = "post"
// reqMethod = "not given "   // yeha error 




//  union of objects 
type Game = {
    id:number,
    name:string
}

type FetchData = {status:200 , game: Game}  | {status:400 , error : string}

function getGameData (): Game {
    return {
        id:524,
        name:"PUBG",
        // gameType : "sutting"  // here showing error because its not exits in fetch type
    }
}



// Narrowing 
type Admin = {
    name:string,
    deleteAll: ()=> void
}


type TeamLead = {
    name:string,
    manageTeam: ()=> void
}


type RegularEmp = {
    name:string,
}

function PerformAction (user: Admin | TeamLead | RegularEmp) : void {
    if("deleteAll" in user){
        user.deleteAll()
    }else if ("manageTeam" in user){
        user.manageTeam()
    }else{
        console.log("first :" , user.name)
    }
}





//  optional channing 

type Buds = {
    name:string,
    model:string,
    color:string
}

function budsTypes (buds?:Buds) {
    console.log(buds?.model)
    // nullish
    console.log(buds?.name ?? "buds name nahi ayaa ")
}