#!/usr/bin/env python3
"""Shared fitting model for pendulum records (same basis as sim/xu_fit.py).

x(t) = c0 + c1 (t - 30) + e^{-gamma t}[A cos(wd t) + B sin(wd t)] + a * phi(t)
where phi(t) is the position response (m per m/s^2) to a constant acceleration
switched on at t_on and off at t_off.
"""
import numpy as np
from scipy.signal import lsim

G = 9.81


def oscillator_design(t, L=0.30, Q=1500.0, t_on=10.0, t_40=None, t_off=40.0):
    """Design matrix; columns: [1, (t-30)/30, e^-gt cos, e^-gt sin, phi]."""
    w0 = np.sqrt(G / L)
    gamma = w0 / (2.0 * Q)
    wd = np.sqrt(w0 * w0 - gamma * gamma)
    u = ((t >= t_on) & (t < t_off)).astype(float)
    _, y, _ = lsim(([1.0], [1.0, 2.0 * gamma, w0 * w0]), U=u, T=t)
    phi = 1e6 * np.ravel(y)  # um per m/s^2 (the data are in um)
    return np.column_stack([
        np.ones_like(t), (t - 30.0) / 30.0,
        np.exp(-gamma * t) * np.cos(wd * t),
        np.exp(-gamma * t) * np.sin(wd * t),
        phi,
    ])


def fit_trace(t, x_um, sigma_um=5.0, **kw):
    """Linear fit of x_um(t); returns acceleration a in m/s^2 and its 1-sigma."""
    X = oscillator_design(t, **kw)
    P = np.linalg.pinv(X)
    C = P @ x_um
    cov = np.linalg.inv(X.T @ X)
    a = float(C[4])
    sigma = float(sigma_um * np.sqrt(cov[4, 4]))
    resid = x_um - X @ C
    return {"a": a, "sigma": sigma, "coef": C, "X": X, "resid": resid}
