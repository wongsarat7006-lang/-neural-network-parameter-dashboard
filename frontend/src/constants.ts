export interface ActivationInfo {
  value: string;
  label: string;
  usage: string;
}

export const ACTIVATIONS: ActivationInfo[] = [
  { value: "relu", label: "ReLU", usage: "Hidden Layer ทั่วไป แนะนำให้เริ่มต้น" },
  { value: "leaky_relu", label: "Leaky ReLU", usage: "ลดปัญหาเซลล์ประสาทไม่ทำงาน (Dying ReLU)" },
  { value: "sigmoid", label: "Sigmoid", usage: "เหมาะกับการจำแนก 2 ประเภท" },
  { value: "tanh", label: "Tanh", usage: "เหมาะกับข้อมูลที่มีค่าบวกและลบ" },
  { value: "softmax", label: "Softmax", usage: "เหมาะกับ Output Layer ของ Multiclass (ไม่แนะนำสำหรับ Hidden Layer)" },
  { value: "linear", label: "Linear", usage: "เหมาะกับการทำนายค่าตัวเลขต่อเนื่อง (Regression)" },
];

export const LEARNING_RATES = [0.1, 0.01, 0.001, 0.0001];

export const OPTIMIZERS = [
  { value: "adam", label: "Adam" },
  { value: "sgd", label: "SGD" },
];

export const LOSS_FUNCTIONS = [
  { value: "sparse_categorical_crossentropy", label: "Sparse Categorical Crossentropy (label เป็นเลขคลาส 0,1,2,...)" },
  { value: "categorical_crossentropy", label: "Categorical Crossentropy (label แบบ One-hot)" },
];
