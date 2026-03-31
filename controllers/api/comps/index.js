'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/wmbbusers.js');
var compModel = require('../../../models/comp.js');
var crypto = require('crypto');

module.exports = function(router) {

	router.post('/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				compModel.existsComp(req.body.compName, req.body.compAlia, 0, function(err,
				result) {
					if (result.length) {
						res.end('{"err":true,"errMsg":"公司名已存在。"}');
					} else {
						userModel.getUserId(req.body.userName, function(err, result) {
							var lice, auth, logo, admi = result[0].user;

							if (req.files.lice) {
								lice = '/lice/' + admi + path.extname(req.files.lice.name);
								fs.rename(req.files.lice.path, path.join(__dirname,'../../../public', lice));
							} else {
								lice = req.body.lice;
							}
							if (req.files.auth) {
								auth = '/auth/' + admi + path.extname(req.files.auth
									.name);
								fs.rename(req.files.auth.path, path.join(__dirname,
									'../../../public', auth));
							} else {
								auth = req.body.auth;
							}
							if (req.files.logo) {
								logo = '/logo/' + admi + path.extname(req.files.logo
									.name);
								fs.rename(req.files.logo.path, path.join(__dirname,
									'../../../public', logo));
							} else {
								logo = req.body.logo;
							}

							compModel.newComp(admi, req.body.compName, req.body
								.compAlia, req.body.indu, req.body.port, req
								.body.phon,
								req.body.fax, req.body.addr, lice, auth, logo,
								function(err, result) {
									res.end('{"err":false,"errMsg":"","comp":' +
										result.insertId + '}');
									//res.end('{"err":false,"errMsg":0,"comp":' + result.insertId + '}');
								});
						});
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
				//res.end('{"err":true,"errMsg":1}');
			}
		});
	});

	router.put('/:comp/', function(req, res) {
		if (req.body.compName) {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
				if (result) {
					userModel.getUserId(req.body.userName, function(err, result) {
						var lice, auth, logo, admi = result[0].user;
						compModel.existsComp(req.body.compName, req.body.compAlia, admi,
							function(err, result) {
								if (result.length) {
									res.end('{"err":true,"errMsg":"公司名已存在。"}');
								} else {
									if (req.files.lice) {
										lice = '/lice/' + admi + path.extname(req.files
											.lice.name);
										fs.rename(req.files.lice.path, path.join(
											__dirname, '../../../public', lice));
									} else {
										lice = req.body.lice;
									}
									if (req.files.auth) {
										auth = '/auth/' + admi + path.extname(req.files
											.auth.name);
										fs.rename(req.files.auth.path, path.join(
											__dirname, '../../../public', auth));
									} else {
										auth = req.body.auth;
									}
									if (req.files.logo) {
										logo = '/logo/' + admi + path.extname(req.files
											.logo.name);
										fs.rename(req.files.logo.path, path.join(
											__dirname, '../../../public', logo));
									} else {
										logo = req.body.logo;
									}
									compModel.editComp(admi, req.params.comp, req.body
										.compName, req.body.compAlia, req.body
										.EcompName, req.body.indu,
										req.body.port, req.body.phon, req.body.fax,
										req.body.addr, lice, auth, logo,
										function(err, result) {
											if (result.affectedRows) {
												res.end('{"err":false,"errMsg":"","comp":' +
													req.params.comp + '}'
													); //0 = 修改成功
											} else {
												res.end(
													'{"err":true,"errMsg":"操作异常。"}');
											}
										});
								}
							});
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
					//res.end('{"err":true,"errMsg":1}');
				}
			});
		} else if (req.body.Tax) {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,
			msg) {
				if (result) {
					compModel.editCompTax(req.body.admi, req.params.comp, req.body.invoicecompName,
						req.body.invoiceEcompName, req.body.invoiceAdd, req.body.invoiceEAdd,
						req.body.RMBbank, req.body.RMBbankNo, req.body.USDbank, req.body
						.USDbankNo, req.body.TaxNo, req.body.mailadd, req.body.IsGtaxpayer,
						function(err, result) {
							res.end('{"err":false,"errMsg":"","comp":' + req.params.comp + '}');
							//res.end('{"err":false,"errMsg":0,"comp":' + req.params.comp + '}');
						});
				}
			});
		} else if (req.body.Other) {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,msg) {
				if (result) {
					compModel.editCompOtherInfo(req.params.comp, req.body.admi, req.body
						.information, req.body.advinfo,
						function(err, result) {
							res.end('{"err":false,"errMsg":"","comp":' + req.params.comp + '}');
							//res.end('{"err":false,"errMsg":0,"comp":' + req.params.comp + '}');
						});
				}
			});
		} else {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,msg) {
				if (result) {
					var logo = '';
					if (req.files.logo) {
						logo = '/logo/' + msg.user + path.extname(req.files.logo.name);
						fs.rename(req.files.logo.path, path.join(__dirname, '../../../public',
							logo));
					} else {
						logo = req.body.logo;
					}
					compModel.editCompInfo(msg.user, req.params.comp, req.body.addr, req.body.phon,
						req.body.fax, logo,
						function(err, result) {
							if (result.affectedRows) {
								res.end('{"err":false,"errMsg":"","comp":' + req.params.comp +
									'}'); // 0= 修改成功
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
					//res.end('{"err":true,"errMsg":1}');
				}
			});
		}
	});

	router.get('/', function(req, res) {
		var c, p;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				if (req.query.isAlia) {
					compModel.getCompsAlia(req.query.compAlia, function(err, result) {
						res.end('{"err":false,"errMsg":0,"rowCount":' + result.length +
							',"rows":' + JSON.stringify(result) + '}');
					});
				} else if (req.query.checkexists) {  //compAlia也用compName代替识别公司
					compModel.existsComp(req.query.compName,req.query.compName,0,function(err,result) {
						if (result.length) {
							res.end('{"err":true,"errMsg":"公司名已存在。"}');
						} else {
							res.end('{"err":false,"errMsg":""}');
						}
					});
				} else if (req.query.checkvipexists) {  //compAlia也用compName代替识别公司
					compModel.existsvipComp(req.query.compName,function(err,result) {
						if (result.length) {
							res.end('{"err":false,"admi":"'+result[0].admi+'","admicomp":"'+result[0].admicomp+
							'","admiuserAcco":"'+result[0].admiuserAcco+'","admiName":"'+result[0].admiName+'","errMsg":""}');
						} else {
							res.end('{"err":true,"errMsg":"搜寻不到公司名"}');
						}
					});
				} else {
					if (req.query.rowCount) {
						c = parseInt(req.query.rowCount);
					} else {
						c = 0;
					}
					if (req.query.pageIndex) {
						p = parseInt(req.query.pageIndex);
					} else {
						p = 1;
					}
					compModel.getComps(c, p, req.query.compName, function(err, result) {
						res.end('{"err":false,"errMsg":"","rowCount":' + result.length +
							',"rows":' + JSON.stringify(result) + '}');
						//res.end('{"err":false,"errMsg":0,"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
					});
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
				//res.end('{"err":true,"errMsg":1}');
			}
		});
	});

	router.get('/:comp/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				compModel.getComp(req.params.comp, function(err, result) {
					if (result.length) {
						//res.end('{"err":false,"errMsg":"","comp":' + JSON.stringify(result[0]) + '}');
						res.end('{"err":false,"errMsg":"","comp":' + JSON.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"企业不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效2。"}');
				//res.end('{"err":true,"errMsg":1}');
			}
		});
	});

	router.get('/card/:comp/', function(req, res) {
		compModel.getComp(req.params.comp, function(err, result) {
			res.end('{"err":false,"errMsg":"","comp":' + JSON.stringify(result[0]) + '}');
		});
	});

	router.get('/picList/:comp/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				compModel.getcompCount(req.params.comp,function(err, resultCount) {
					if (!err) {
						compModel.getcomppic(req.query.pageIndex, req.params.comp,  function(err, result) {
						res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
						',"rows":' + JSON.stringify(result) + '}');
						});
					}
					else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};