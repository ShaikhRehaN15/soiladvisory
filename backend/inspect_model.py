"""
Script to inspect the fertilizer_rf.pkl model structure
Run this to understand what features the model expects
"""
import pickle
import sys

def inspect_model(model_path='fertilizer_rf.pkl'):
    """Inspect the model to understand its structure"""
    try:
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
        
        print("=" * 50)
        print("MODEL INSPECTION REPORT")
        print("=" * 50)
        print(f"\nModel Type: {type(model)}")
        print(f"Model Class: {model.__class__.__name__}")
        
        # Check for scikit-learn model attributes
        if hasattr(model, 'feature_names_in_'):
            print(f"\nFeature Names: {model.feature_names_in_}")
            print(f"Number of Features: {len(model.feature_names_in_)}")
        
        if hasattr(model, 'n_features_in_'):
            print(f"\nNumber of Features (n_features_in_): {model.n_features_in_}")
        
        if hasattr(model, 'classes_'):
            print(f"\nOutput Classes: {model.classes_}")
            print(f"Number of Classes: {len(model.classes_)}")
        
        if hasattr(model, 'n_classes_'):
            print(f"\nNumber of Classes (n_classes_): {model.n_classes_}")
        
        # Check for XGBoost specific attributes
        if hasattr(model, 'get_booster'):
            print("\nXGBoost Model Detected")
            booster = model.get_booster()
            if hasattr(booster, 'feature_names'):
                print(f"Feature Names: {booster.feature_names}")
        
        # Check for feature importance if available
        if hasattr(model, 'feature_importances_'):
            print(f"\nFeature Importances Available: Yes")
            print(f"Feature Importances Shape: {model.feature_importances_.shape}")
        
        # Try to get model parameters
        if hasattr(model, 'get_params'):
            params = model.get_params()
            print(f"\nModel Parameters:")
            for key, value in list(params.items())[:10]:  # Show first 10
                print(f"  {key}: {value}")
        
        print("\n" + "=" * 50)
        print("Inspection Complete")
        print("=" * 50)
        
    except FileNotFoundError:
        print(f"Error: Model file '{model_path}' not found")
        sys.exit(1)
    except Exception as e:
        print(f"Error inspecting model: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == '__main__':
    inspect_model()


