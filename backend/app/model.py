"""สร้างโมเดล Neural Network จริงด้วย TensorFlow/Keras"""
import tensorflow as tf

VALID_ACTIVATIONS = {"relu", "leaky_relu", "sigmoid", "tanh", "linear", "softmax"}
VALID_OPTIMIZERS = {"adam", "sgd"}
VALID_LOSSES = {"sparse_categorical_crossentropy", "categorical_crossentropy"}


def build_optimizer(name: str, learning_rate: float):
    name = name.lower()
    if name == "sgd":
        return tf.keras.optimizers.SGD(learning_rate=learning_rate)
    return tf.keras.optimizers.Adam(learning_rate=learning_rate)


def build_model(
    input_dim: int,
    n_classes: int,
    hidden_layers: list[int],
    hidden_activation: str,
    output_activation: str,
    optimizer: str,
    learning_rate: float,
    loss_function: str,
) -> tf.keras.Model:
    hidden_activation = hidden_activation.lower()
    if hidden_activation not in VALID_ACTIVATIONS:
        hidden_activation = "relu"

    model = tf.keras.Sequential()
    model.add(tf.keras.layers.Input(shape=(input_dim,)))
    for neurons in hidden_layers:
        model.add(tf.keras.layers.Dense(neurons, activation=hidden_activation))
    model.add(tf.keras.layers.Dense(n_classes, activation=output_activation))

    loss = loss_function if loss_function in VALID_LOSSES else "sparse_categorical_crossentropy"
    model.compile(
        optimizer=build_optimizer(optimizer, learning_rate),
        loss=loss,
        metrics=["accuracy"],
    )
    return model
