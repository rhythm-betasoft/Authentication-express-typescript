import { Request, Response } from "express";
import { read, write } from "../utils/fileHandler";
import { User } from "../models/userModel"
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
const ACCESS_SECRET = process.env.ACCESS_SECRET || "abcde"
const REFRESH_SECRET = process.env.REFRESH_SECRET || "abcde"


class UserController {
  static allUsers(req: Request, res: Response) {
    const users: User[] = read();
    res.json(users);
  }
  static async register(req: Request, res: Response) {
    const { name, email, password, confirm } = req.body

    if (!name || !email || !password || !confirm) {
      return res.status(400).json({ message: "all fields are required" })
    }
    if (password !== confirm) {
      return res.status(400).json({ message: "Passwords do not match" });
    }
    const users: User[] = read()
    const existingUser = users.find((user: any) => user.email === email);
    if (existingUser) {
      return res.json({ message: "Email already registered" });
    }
  const hashedPassword =await bcrypt.hash(password, 10);
    const newUser: User = {
      id: users.length + 1,
      name,
      email,
      password: hashedPassword,
    } 
    users.push(newUser)
    write(users)
    return res.status(201).json({ message: "User registered successfully", user: newUser });
  }

  static async login(req: Request, res: Response) {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const users: User[] = read();
    const user = users.find((u) => u.email === email)

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }
  

    const accesstoken = jwt.sign(
      { id: user.id, email: user.email },
      ACCESS_SECRET,
      { expiresIn: "2m" }
    )

    const refreshtoken=jwt.sign(
      {id:user.id,email:user.email},
      REFRESH_SECRET,
      {expiresIn:"1d"}
    )

    return res.status(200).json({ message: "Login successful", accesstoken,refreshtoken, user });
  }
  static refresh(req: Request, res: Response) {
  const { refreshtoken } = req.body;

  if (!refreshtoken) {
    return res.status(401).json({ message: "No refresh token provided" });
  }

  try {
   const decoded = jwt.verify(refreshtoken, REFRESH_SECRET) as { id: number; email: string };

    const newAccessToken = jwt.sign(
      { id: decoded.id, email: decoded.email },
      ACCESS_SECRET,
      { expiresIn: "2m" }
    );

    return res.status(200).json({ accesstoken: newAccessToken });
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired refresh token" });
  }
}


  static profile(req: Request, res: Response) {
    return res.status(200).json({ message: "Hello" });
}

}
export default UserController