const fs = require('fs');

let html = fs.readFileSync('checkout.html', 'utf8');

const oldShip = `                                <!-- JNE -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="jne-reg" checked>
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-shipping-fast"></i>
                                            <span>JNE Regular</span>
                                        </div>
                                        <p class="eta">Estimasi 2-3 hari</p>
                                        <div class="price-tag free">GRATIS</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>

                                <!-- JNE YES -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="jne-yes">
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-plane-departure"></i>
                                            <span>JNE YES</span>
                                        </div>
                                        <p class="eta">Estimasi 1 hari (Besok Sampai)</p>
                                        <div class="price-tag">Rp 25.000</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>

                                <!-- SiCepat -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="sicepat">
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-bolt"></i>
                                            <span>SiCepat Reg</span>
                                        </div>
                                        <p class="eta">Estimasi 2-4 hari</p>
                                        <div class="price-tag free">GRATIS</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>

                                <!-- Ambil di Toko -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="pickup">
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-store"></i>
                                            <span>Ambil di Toko</span>
                                        </div>
                                        <p class="eta">Pandurenan, Gebog, Kudus</p>
                                        <div class="price-tag free">GRATIS</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>`;

const newShip = `                                <!-- J&T Kargo -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="jnt-kargo" checked>
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-truck-loading"></i>
                                            <span>J&T Kargo</span>
                                        </div>
                                        <p class="eta">Cocok untuk pesanan partai besar</p>
                                        <div class="price-tag free">Menyesuaikan</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>

                                <!-- JNE -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="jne">
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-shipping-fast"></i>
                                            <span>JNE</span>
                                        </div>
                                        <p class="eta">Reguler / YES</p>
                                        <div class="price-tag free">Menyesuaikan</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>

                                <!-- J&T Express -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="jnt">
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-shipping-fast"></i>
                                            <span>J&T Express</span>
                                        </div>
                                        <p class="eta">Reguler</p>
                                        <div class="price-tag free">Menyesuaikan</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>

                                <!-- Lainnya -->
                                <label class="selection-card">
                                    <input type="radio" name="shipping" value="lainnya">
                                    <div class="card-content">
                                        <div class="carrier-logo">
                                            <i class="fas fa-box"></i>
                                            <span>Ekspedisi Lainnya</span>
                                        </div>
                                        <p class="eta">Sesuai kesepakatan</p>
                                        <div class="price-tag free">Menyesuaikan</div>
                                    </div>
                                    <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                                </label>`;

fs.writeFileSync('checkout.html', html.replace(oldShip.trim(), newShip.trim()));
console.log('done checkout.html');
