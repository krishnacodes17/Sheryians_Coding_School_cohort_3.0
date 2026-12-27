interface User {
  readonly _id: number;
  name: string;
  email: string;
}

type UserReqBody = Pick<User, "email" | "name">;


type userREsponse = Omit<User , "name" >

type UpdaterdUser = Partial<User >