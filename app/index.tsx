import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type AppState = "login" | "camera" | "success";

export default function Index() {
  const [appState, setAppState] = useState<AppState>("login");
  const [facing, setFacing] = useState<CameraType>("front");
  const ref = useRef<CameraView>(null);
  const [uri, setUri] = useState<string | undefined>(undefined);
  const [status, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (status?.granted && appState === "camera" && !isProcessing) {
      setCountdown(3);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            takePicture();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [status?.granted, appState, isProcessing]);

  const takePicture = async () => {
    try {
      setIsProcessing(true);
      const photo = await ref.current?.takePictureAsync();
      setUri(photo?.uri);
      setTimeout(() => {
        const isSuccessful = Math.random() > 0.1;

        if (isSuccessful) {
          setAppState("success");
        } else {
          Alert.alert(
            "Error de Autenticación",
            "No se pudo verificar la identidad. Intenta nuevamente.",
            [
              {
                text: "Reintentar",
                onPress: () => {
                  setIsProcessing(false);
                  setUri(undefined);
                },
              },
              {
                text: "Volver",
                onPress: () => {
                  setAppState("login");
                  setIsProcessing(false);
                  setUri(undefined);
                },
              },
            ]
          );
        }
      }, 2000);
    } catch (error) {
      Alert.alert("Error", "No se pudo tomar la foto");
      setIsProcessing(false);
    }
  };

  const toggleCameraFacing = () => {
    if (!isProcessing) {
      setFacing((prev) => (prev === "front" ? "back" : "front"));
    }
  };

  const resetApp = () => {
    setAppState("login");
    setUri(undefined);
    setIsProcessing(false);
    setCountdown(0);
  };

  if (appState === "login") {
    return (
      <View style={styles.loginContainer}>
        <Text style={styles.title}>Bienvenido</Text>
        <Text style={styles.subtitle}>
          Accede a tu cuenta mediante reconocimiento facial
        </Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => setAppState("camera")}
        >
          <Text style={styles.loginButtonText}>Iniciar Sesión con Cámara</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (appState === "success") {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successTitle}>¡Login Exitoso!</Text>
        <Text style={styles.successSubtitle}>
          Identidad verificada correctamente
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={resetApp}>
          <Text style={styles.backButtonText}>Volver al Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!status) {
    return <View style={styles.loadingContainer} />;
  }

  if (!status.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Se requiere permiso para usar la cámara
        </Text>
        <Button title="Conceder Permiso" onPress={requestPermission} />
        <TouchableOpacity
          style={styles.backToLoginButton}
          onPress={() => setAppState("login")}
        >
          <Text style={styles.backToLoginText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={ref}>
        <View style={styles.overlay}>
          <View style={styles.headerContainer}>
            <Text style={styles.instructionText}>
              {countdown > 0
                ? `Preparándose para capturar en ${countdown}...`
                : isProcessing
                ? "Verificando identidad..."
                : "Posiciona tu rostro en el centro"}
            </Text>
          </View>

          <View style={styles.centerContainer}>
            <View style={styles.faceFrame} />
            {isProcessing && (
              <View style={styles.processingContainer}>
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.processingText}>Analizando...</Text>
              </View>
            )}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, isProcessing && styles.buttonDisabled]}
              onPress={() => setAppState("login")}
              disabled={isProcessing}
            >
              <Text style={styles.text}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, isProcessing && styles.buttonDisabled]}
              onPress={toggleCameraFacing}
              disabled={isProcessing}
            >
              <Text style={styles.text}>Cambiar Cámara</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, isProcessing && styles.buttonDisabled]}
              onPress={() => {
                if (!isProcessing) {
                  setCountdown(0);
                  takePicture();
                }
              }}
              disabled={isProcessing}
            >
              <Text style={styles.text}>Capturar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  headerContainer: {
    padding: 20,
    alignItems: "center",
    marginTop: 50,
  },
  instructionText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 10,
    borderRadius: 8,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  faceFrame: {
    width: 200,
    height: 250,
    borderWidth: 2,
    borderColor: "#00ff00",
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  processingContainer: {
    position: "absolute",
    alignItems: "center",
  },
  processingText: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 20,
    paddingBottom: 50,
  },
  button: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    minWidth: 80,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
    opacity: 0.6,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
  loginContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 40,
    color: "#666",
    lineHeight: 24,
  },
  loginButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 10,
    minWidth: 250,
    alignItems: "center",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0fff0",
    padding: 20,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#00aa00",
    marginBottom: 10,
  },
  successSubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 40,
  },
  backButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 10,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  permissionText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  backToLoginButton: {
    marginTop: 20,
    padding: 10,
  },
  backToLoginText: {
    color: "#007AFF",
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
