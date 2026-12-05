import { describe, expect, it } from "bun:test";
import { packagesFor } from "./runner";

describe("packagesFor", () => {
  it("installs nothing for plain Python", () => {
    expect(packagesFor('print("flask")\n# import flask')).toEqual([]);
  });
  it("installs Flask for Flask and Flask-Login imports", () => {
    expect(packagesFor("from flask import Flask")).toEqual(["flask"]);
    expect(packagesFor("x = 1\nfrom flask_login import LoginManager")).toEqual(["flask"]);
  });
  it("adds SQLAlchemy only when the code uses it", () => {
    expect(packagesFor("from flask import Flask\nfrom flask_sqlalchemy import SQLAlchemy")).toEqual(["flask", "sql"]);
  });
  it("adds the crypto shim for password hashing", () => {
    expect(packagesFor("from werkzeug.security import generate_password_hash")).toEqual(["flask", "crypto"]);
  });
});
