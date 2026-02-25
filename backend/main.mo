import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";

actor {
  public type ObjectId = Nat;

  public type ObjectType = {
    #cube;
    #sphere;
    #cone;
    #cylinder;
  };

  public type Position = {
    x : Float;
    y : Float;
    z : Float;
  };

  public type Rotation = {
    x : Float;
    y : Float;
    z : Float;
  };

  public type Scale = {
    x : Float;
    y : Float;
    z : Float;
  };

  public type Color = {
    r : Float;
    g : Float;
    b : Float;
    a : Float;
  };

  public type SceneObject = {
    id : ObjectId;
    objectType : ObjectType;
    position : Position;
    rotation : Rotation;
    scale : Scale;
    color : Color;
    name : Text;
  };

  public type Scene = {
    objects : [SceneObject];
  };

  let objectsMap = Map.empty<ObjectId, SceneObject>();
  var nextObjectId : ObjectId = 0;

  public shared ({ caller }) func addObject(objectType : ObjectType, position : Position, rotation : Rotation, scale : Scale, color : Color, name : Text) : async ObjectId {
    let id = nextObjectId;
    nextObjectId += 1;

    let sceneObject : SceneObject = {
      id;
      objectType;
      position;
      rotation;
      scale;
      color;
      name;
    };

    objectsMap.add(id, sceneObject);
    id;
  };

  public shared ({ caller }) func updateObject(id : ObjectId, position : Position, rotation : Rotation, scale : Scale, color : Color, name : Text) : async () {
    switch (objectsMap.get(id)) {
      case (null) { Runtime.trap("Object with ID " # id.toText() # " does not exist.") };
      case (?existingObject) {
        let updatedObject : SceneObject = {
          id;
          objectType = existingObject.objectType;
          position;
          rotation;
          scale;
          color;
          name;
        };
        objectsMap.add(id, updatedObject);
      };
    };
  };

  public shared ({ caller }) func removeObject(id : ObjectId) : async () {
    switch (objectsMap.get(id)) {
      case (null) { Runtime.trap("Object with ID " # id.toText() # " does not exist.") };
      case (?_) { objectsMap.remove(id) };
    };
  };

  public query ({ caller }) func getObject(id : ObjectId) : async SceneObject {
    switch (objectsMap.get(id)) {
      case (null) { Runtime.trap("Object with ID " # id.toText() # " does not exist.") };
      case (?sceneObject) { sceneObject };
    };
  };

  public query ({ caller }) func getAllObjects() : async [SceneObject] {
    objectsMap.values().toArray();
  };

  public shared ({ caller }) func clearScene() : async () {
    objectsMap.clear();
    nextObjectId := 0;
  };

  public query ({ caller }) func getScene() : async Scene {
    {
      objects = objectsMap.values().toArray();
    };
  };

  public shared ({ caller }) func saveScene(scene : Scene) : async () {
    objectsMap.clear();
    for (sceneObject in scene.objects.values()) {
      objectsMap.add(sceneObject.id, sceneObject);
      if (sceneObject.id >= nextObjectId) {
        nextObjectId := sceneObject.id + 1;
      };
    };
  };

  public shared ({ caller }) func loadScene() : async Scene {
    {
      objects = objectsMap.values().toArray();
    };
  };
};
