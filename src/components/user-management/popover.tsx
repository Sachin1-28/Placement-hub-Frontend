// components/Popover.tsx
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
 
// interface PopoverProps {
//   isOpen: boolean;
//   closeModal: () => void;
//   modules: { module: string; submodule: string; }[];
// }
 
interface Submodule {
  submodule: string;
  submodules_functionality: string[];
}
 
interface Module {
  module: string;
  module_functionality: string[];
  access: Submodule[];
}
 
interface PopoverProps {
  isOpen: boolean;
  closeModal: () => void;
  modules: Module[];
}
 
const Popover: React.FC<PopoverProps> = ({ isOpen, closeModal, modules }) => {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={closeModal}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>
 
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-full p-4 text-center"
            style={{
              backdropFilter: "blur(8px)", // Apply the blur effect
              backgroundColor: "rgba(0, 0, 0, 0.5)", // Apply the dark overlay
            }}
          >
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Card
                className="w-full max-w-md md:max-w-lg lg:max-w-xl p-6 text-left mt-10 transition-all transform shadow-xl rounded-2xl relative"
                style={{ backgroundColor: "#FFF1DB" }}
              >                <CardHeader>
                  <h1 className="text-lg font-semibold leading-6">
                    Modules and Submodules
                  </h1>
                  <button
                    onClick={closeModal}
                    className="text-gray-500 hover:text-gray-700 focus:outline-none absolute top-2 right-2"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </CardHeader>
               
                <CardContent className="flex-grow overflow-y-auto p-4 max-h-[55vh] hide-scrollbar">
                  {modules &&
                    modules?.map((module, moduleIndex) => (
                      <div
                        key={moduleIndex}
                        className="mb-6 p-4 rounded-lg shadow-md"
                        style={{ backgroundColor: "#D4BDAC" }}
                      // Module box style
                      >
                        <h4
                          className="font-semibold p-2 rounded"
                          style={{ backgroundColor: "#D4BDAC" }} // Module background color
                        >
                          {module?.module}
                        </h4>
                        <div className="ml-4 mt-2">
                          <ul className="list-disc list-inside mb-2">
                            {module?.module_functionality?.map((func, funcIndex) => (
                              <li
                                key={funcIndex}
                                className="p-2 rounded bg-white shadow-sm mb-1" // Module functionality box style
                              >
                                {func}
                              </li>
                            ))}
                          </ul>
                          {module?.access?.map((submodule, subIndex) => (
                            <div
                              key={subIndex}
                              className="ml-4 mb-4 p-4 bg-gray-100 rounded-lg shadow-md" // Submodule box style
                            >
                              <h6
                                className="font-medium p-2 rounded"
                              // style={{ backgroundColor: "#536493" }} // Submodule background color
                              >
                                {submodule?.submodule}
                              </h6>
                              <ul className="list-disc list-inside mt-2">
                                {submodule?.submodules_functionality?.map((func, funcIndex) => (
                                  <li
                                    key={funcIndex}
                                    className="p-2 rounded bg-white shadow-sm mb-1" // Submodule functionality box style
                                  >
                                    {func}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
 
  );
};
 
export default Popover;