import "./index.css";
import { Composition } from "remotion";
import { VehicleSafetyVideo } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VehicleSafetyVideo"
        component={VehicleSafetyVideo}
        durationInFrames={525}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
