import { Chart1 } from "@/components/common/chart1";
import { Chart2 } from "@/components/common/chart2";
import { Chart3 } from "@/components/common/chart3";
import { Chart4 } from "@/components/common/chart4";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Dashboard() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="overflow-hidden max-w-[320px] max-h-[505px] sm:max-w-full sm:max-h-full">
        <div className="overflow-auto max-w-[320px] max-h-[505px] sm:max-w-full sm:max-h-full">
          <Card className="w-[850px] mt-5 mb-5">
            <CardHeader>
              <CardTitle>Welcome to SmartCliff Placement Hub</CardTitle>
              <CardDescription>
                Deploy your new project in one-click.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 min-h-screen">
                <div className="flex justify-center items-center">
                  <Chart2 />
                </div>
                <div className="flex justify-center items-center">
                  <Chart3 />
                </div>
                <div className="flex justify-center items-center">
                  <Chart1 />
                </div>
                <div className="flex justify-center items-center">
                  <Chart4 />
                </div>
              </div>{" "}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
