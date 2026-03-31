'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var replModel = require('../../../models/repl.js');
var cabEnquModel = require('../../../models/cabEnqu.js');
var cabDepoModel = require('../../../models/cabDepo.js');
var perscoreModel = require('../../../models/perscore.js');
var accesstokenModel = require('../../../models/accesstoken.js');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var request = require('request');
var moment = require('moment');

var SendtoWeChat = function(accesstoken, type, openid, enqu, repl, cabDisp, currName, depo, stat,
	reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime, callback) {
	var params = {};

	if(stat == 0 && type == 'F') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=Enqu&keyID=" + enqu,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "您收到" + rescompName + "带舱位保函的回盘(回盘号"+repl+")(保函号" + cabDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": enqu,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 0 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=ReplScan&keyID=" + repl,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "回盘带舱位保函的回盘(回盘号"+repl+")(保函号" + cabDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": repl,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 10 && type == 'F') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + cabDisp,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "已成功购买了一个带舱位保函的订单(保函号" + cabDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": cabDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 10 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + cabDisp,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "已成功购买了一个带舱位保函的订单(保函号" + cabDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": cabDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	console.log('params=' + JSON.stringify(params));
	var content = JSON.stringify(params);
	var options = {
		header: 'Content-Type:application/x-www-form-urlencoded',
		method: 'post',
		url: 'https://api.weixin.qq.com/cgi-bin/message/template/send?access_token=' + accesstoken,
		body: JSON.stringify(params)
	};

	request(options, function(err, resp, body) {
		callback(err, resp, body)
	})
};

module.exports = function(router) {
	var score, balance, enquer, currName, resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime,
		currCos, accesstoken, Openid, resObj, Id, depo, enqu, repl, cabDisp, enquccto, replccto, mngr;
	router.post('/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if(result) {
				userModel.getUserSystPriv(req.body.user, function(err, result) {
					console.log(req.body.cabDisp);
					if(result.length && result[0].repl) { 
						if(req.body.cabDisp && req.body.cabDisp != 'null' && req.body.cabDisp != '0') {
							replModel.getCabDispLite(req.body.cabDisp, function(err, rescabDisp) {
								if(rescabDisp.length > 0) {
									enqu = rescabDisp[0].enqu;
									repl = req.body.repl;
									cabDisp = req.body.cabDisp;
									enquer = rescabDisp[0].enquer;
									mngr = rescabDisp[0].mngr;
									reqCompAlia = rescabDisp[0].CompAlia;
									reqcompName = rescabDisp[0].compName;
									//depo = rescabDisp[0].allDepoCos;
									creatTime = rescabDisp[0].creatTime;
									enquccto = rescabDisp[0].enquccto;
									replccto = req.body.ccto;
									
									cabDepoModel.getcabResidual(req.body.userName, null, function(err, resResi) {
										if(rescabDisp[0].curr == 1) {
											balance = resResi[0].residual
										}
										if(rescabDisp[0].curr == 2) {
											balance = resResi[0].resiUsd
										}
										resCompAlia = resResi[0].CompAlia;
										rescompName = resResi[0].compName;

										console.log('freiCurr=' + req.body.freiCurr);
										if(req.body.freiCurr == 1) {
											currName = '¥';
										}
										if(req.body.freiCurr == 2) {
											currName = '$';
										}
										depo = (req.body.GP20 ? parseFloat(req.body.GP20) : 0) + (req.body.GP40 ? parseFloat(req.body.GP40) : 0) +
											(req.body.NOR40 ? parseFloat(req.body.NOR40) : 0) + (req.body.HQ40 ? parseFloat(req.body.HQ40) : 0) +
											(req.body.HQ45 ? parseFloat(req.body.HQ45) : 0) + (req.body.RF20 ? parseFloat(req.body.RF20) : 0) +
											(req.body.RF40 ? parseFloat(req.body.RF40) : 0) + (req.body.FR20 ? parseFloat(req.body.FR20) : 0) +
											(req.body.FR40 ? parseFloat(req.body.FR40) : 0) + (req.body.RTMi ? parseFloat(req.body.RTMi) : 0) +
											(req.body.KGAi ? parseFloat(req.body.KGAi) : 0);
										console.log('depo=' + depo);
										console.log('currName=' + currName);

										if(parseFloat(rescabDisp[0].allDepo) <= balance) {
											replModel.newRepl(req.body.repl, req.body.userName,
												req.body.carr ? req.body.carr : 0, req.body.tranPort ? req.body.tranPort : 0,
												req.body.sailTime ? req.body.sailTime : 0, req.body.closTime ? req.body.closTime : 0,
												req.body.sailDays ? req.body.sailDays : 0, req.body.freiCurr,
												req.body.GP20 ? req.body.GP20 : 0, req.body.GP40 ? req.body.GP40 : 0,
												req.body.NOR40 ? req.body.NOR40 : 0, req.body.HQ40 ? req.body.HQ40 : 0,
												req.body.HQ45 ? req.body.HQ45 : 0, req.body.RTMi ? req.body.RTMi : 0,
												req.body.KGAi ? req.body.KGAi : 0, req.body.RF20 ? req.body.RF20 : 0,
												req.body.RF40 ? req.body.RF40 : 0, req.body.FR20 ? req.body.FR20 : 0,
												req.body.FR40 ? req.body.FR40 : 0, req.body.replMemo ? req.body.replMemo : '',
												req.body.expiDate ? req.body.expiDate : null, req.body.ccto ? req.body.ccto : '[]',
												req.body.trans ? req.body.trans : null, req.body.voyage ? req.body.voyage : null,
												req.body.lastShutTime ? req.body.lastShutTime : null,
												req.body.cabDisp ? req.body.cabDisp : null, req.body.delayhours ? req.body.delayhours : null,
												req.body.cabsailTime ? req.body.cabsailTime : null, req.body.cabclosTime ? req.body.cabclosTime : null,

												function(err, result) {
													if(err) {
														res.end('{"err":true,"errMsg":"回盘失败。"}');
													} else {
														repl = result.insertId ? result.insertId : req.body.repl;
														replModel.addCabDepoDet(req.body.user, req.body.cabDisp, req.body.repl, 2,
															parseInt(rescabDisp[0].curr), 0 - parseFloat(rescabDisp[0].allDepo), balance - parseFloat(rescabDisp[0].allDepo), '回盘供舱，保函定金');
														//res.end('{"err":false,"errMsg":"","repl":' + req.body.repl +'}');

														perscoreModel.getperscorebyType('GRL', function(err, resultscore) {
															if(resultscore.length) {
																score = resultscore[0].score;
																perscoreModel.newperscore(req.body.user, 'GRL', (result.insertId ? result.insertId : req.body.repl), '回盘', function(err, newresult) {
																	if(!err) {
																		res.end('{"err":false,"errMsg":"","repl":' + (result.insertId ? result.insertId : req.body.repl) + ',"score":' + score + '}');
																	} else {
																		res.end('{"err":false,"errMsg":"","repl":' + (result.insertId ? result.insertId : req.body.repl) + ',"score":0}');
																	}
																});
															} else {
																res.end('{"err":false,"errMsg":"","repl":' + (result.insertId ? result.insertId : req.body.repl) + ',"score":0}');
															}
														});

														wmbbuserModel.getwxTokenByuser(enquer, function(err, resultpayUser) {
															console.log('resultpayUser=' + JSON.stringify(resultpayUser));
															if(resultpayUser.length > 0) {
																if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																	accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																		if(!err) {
																			accesstoken = resultaccesstoken[0].access_token;
																			console.log('accesstoken=' + accesstoken);
																			Openid = resultpayUser[0].wxtoken;
																			console.log('Openid=' + Openid);

																			SendtoWeChat(accesstoken, 'F', Openid, enqu,repl,cabDisp, currName, depo, 0,
																				reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																				function(err, resp, body) {
																					if(!err && body) {
																						resObj = JSON.parse(body);
																						console.log(resObj);
																					}
																				})
																		}
																	});
																}
															}
														});

														wmbbuserModel.getwxTokenByuser(mngr, function(err, resultpayUser) {
															console.log('resultpayUser=' + JSON.stringify(resultpayUser));
															if(resultpayUser.length > 0) {
																if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																	accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																		if(!err) {
																			accesstoken = resultaccesstoken[0].access_token;
																			console.log('accesstoken=' + accesstoken);
																			Openid = resultpayUser[0].wxtoken;
																			console.log('Openid=' + Openid);

																			SendtoWeChat(accesstoken, 'F', Openid, enqu,repl,cabDisp, currName, depo, 0,
																				reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																				function(err, resp, body) {
																					if(!err && body) {
																						resObj = JSON.parse(body);
																						console.log(resObj);
																					}
																				})
																		}
																	});
																}
															}
														});

														wmbbuserModel.getwxTokenByuser(req.body.user, function(err, resultpayUser) {
															console.log('resultpayUser=' + JSON.stringify(resultpayUser));
															if(resultpayUser.length > 0) {
																if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																	accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																		if(!err) {
																			accesstoken = resultaccesstoken[0].access_token;
																			console.log('accesstoken=' + accesstoken);
																			Openid = resultpayUser[0].wxtoken;
																			console.log('Openid=' + Openid);

																			SendtoWeChat(accesstoken, 'S', Openid, simpenqu, simprepl, 0,
																				reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																				function(err, resp, body) {
																					if(!err && body) {
																						resObj = JSON.parse(body);
																						console.log(resObj);
																					}
																				})
																		}
																	});
																}
															}
														});

														JSON.parse(enquccto).forEach(function(m) {
															console.log('muser1=' + m.user);
															wmbbuserModel.getwxTokenByuser(m.user, function(err, resultpayUser) {
																console.log('resultpayUser=' + JSON.stringify(resultpayUser));
																if(resultpayUser.length > 0) {
																	if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																		accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																			if(!err) {
																				accesstoken = resultaccesstoken[0].access_token;
																				console.log('accesstoken=' + accesstoken);
																				Openid = resultpayUser[0].wxtoken;
																				console.log('Openid=' + Openid);
	
																				SendtoWeChat(accesstoken, 'F', Openid, enqu,repl,cabDisp, currName, depo, 0,
																					reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																					function(err, resp, body) {
																						if(!err && body) {
																							resObj = JSON.parse(body);
																							console.log(resObj);
																						}
																					})
																			}
																		});
																	}
																}
															});
														});

														JSON.parse(replccto).forEach(function(m) {
															console.log('muser2=' + m.user);
															wmbbuserModel.getwxTokenByuser(m.user, function(err, resultpayUser) {
																console.log('resultpayUser=' + JSON.stringify(resultpayUser));
																if(resultpayUser.length > 0) {
																	if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																		accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																			if(!err) {
																				accesstoken = resultaccesstoken[0].access_token;
																				console.log('accesstoken=' + accesstoken);
																				Openid = resultpayUser[0].wxtoken;
																				console.log('Openid=' + Openid);

																				SendtoWeChat(accesstoken, 'S', Openid, enqu,repl,cabDisp, currName, depo, 0,
																					reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																					function(err, resp, body) {
																						if(!err && body) {
																							resObj = JSON.parse(body);
																							console.log(resObj);
																						}
																					})
																			}
																		});
																	}
																}
															});
														});

													}
												});
										} else {
											res.end('{"err":true,"errMsg":"可用押款余额不足。"}');
										}
									})
								} else {
									res.end('{"err":true,"errMsg":"操作异常。"}');
								}
							});
						} else {
							replModel.newRepl(req.body.repl, req.body.userName,
								req.body.carr ? req.body.carr : 0, req.body.tranPort ? req.body.tranPort : 0,
								req.body.sailTime ? req.body.sailTime : 0, req.body.closTime ? req.body.closTime : 0,
								req.body.sailDays ? req.body.sailDays : 0, req.body.freiCurr ? req.body.freiCurr : 'USD',
								req.body.GP20 ? req.body.GP20 : 0, req.body.GP40 ? req.body.GP40 : 0,
								req.body.NOR40 ? req.body.NOR40 : 0, req.body.HQ40 ? req.body.HQ40 : 0,
								req.body.HQ45 ? req.body.HQ45 : 0, req.body.RTMi ? req.body.RTMi : 0,
								req.body.KGAi ? req.body.KGAi : 0, req.body.RF20 ? req.body.RF20 : 0,
								req.body.RF40 ? req.body.RF40 : 0, req.body.FR20 ? req.body.FR20 : 0,
								req.body.FR40 ? req.body.FR40 : 0, req.body.replMemo ? req.body.replMemo : '',
								req.body.expiDate ? req.body.expiDate : null, req.body.ccto ? req.body.ccto : '[]',
								req.body.trans ? req.body.trans : null, req.body.voyage ? req.body.voyage : null,
								req.body.lastShutTime ? req.body.lastShutTime : null,
								req.body.cabDisp ? req.body.cabDisp : null, req.body.delayhours ? req.body.delayhours : null,
								req.body.cabsailTime ? req.body.cabsailTime : null, req.body.cabclosTime ? req.body.cabclosTime : null,
								function(err, result) {
									if(err) {
										res.end('{"err":true,"errMsg":"回盘失败。"}');
									} else {
										repl = result.insertId ? result.insertId : req.body.repl;
										perscoreModel.getperscorebyType('RL', function(err, resultscore) {
											if(resultscore.length) {
												score = resultscore[0].score;
												perscoreModel.newperscore(req.body.user, 'RL', (result.insertId ? result.insertId : req.body.repl), '回盘', function(err, newresult) {
													if(!err) {
														res.end('{"err":false,"errMsg":"","repl":' + (result.insertId ? result.insertId : req.body.repl) + ',"score":' + score + '}');
													} else {
														res.end('{"err":false,"errMsg":"","repl":' + (result.insertId ? result.insertId : req.body.repl) + ',"score":0}');
													}
												});
											} else {
												res.end('{"err":false,"errMsg":"","repl":' + (result.insertId ? result.insertId : req.body.repl) + ',"score":0}');
											}
										});
										wmbbuserModel.getwxTokenByuser(enquer, function(err, resultpayUser) {
											console.log('resultpayUser=' + JSON.stringify(resultpayUser));
											if(resultpayUser.length > 0) {
												if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
														if(!err) {
															accesstoken = resultaccesstoken[0].access_token;
															console.log('accesstoken=' + accesstoken);
															Openid = resultpayUser[0].wxtoken;
															console.log('Openid=' + Openid);

															SendtoWeChat(accesstoken, 'F', Openid, enqu, repl, cabDisp, currName, depo, 0,
																reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																function(err, resp, body) {
																	if(!err && body) {
																		resObj = JSON.parse(body);
																		console.log(resObj);
																	}
																})
														}
													});
												}
											}
										});

										wmbbuserModel.getwxTokenByuser(req.body.user, function(err, resultpayUser) {
											console.log('resultpayUser=' + JSON.stringify(resultpayUser));
											if(resultpayUser.length > 0) {
												if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
														if(!err) {
															accesstoken = resultaccesstoken[0].access_token;
															console.log('accesstoken=' + accesstoken);
															Openid = resultpayUser[0].wxtoken;
															console.log('Openid=' + Openid);

															SendtoWeChat(accesstoken, 'S', Openid, enqu, repl, cabDisp, currName, depo, 0,
																reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																function(err, resp, body) {
																	if(!err && body) {
																		resObj = JSON.parse(body);
																		console.log(resObj);
																	}
																})
														}
													});
												}
											}
										});
										//res.end('{"err":false,"errMsg":"","repl":' + (result.insertId ? result.insertId : req.body.repl) + '}');
									}
								});
						}
					} else {
						res.end('{"err":true,"errMsg":"禁止回盘，请联系客服。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/:repl/', function(req, res) {
		var enqu, repl, cabDisp, score, EType, user, repler, cabDisp, accesstoken, Openid, resObj, Id, currName, resCompAlia, rescompName;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if(result) {
				if(req.body.skip) {
					replModel.skip(req.params.repl, function(err, result) {
						if(err) {
							res.end('{"err":true,"errMsg":"忽略操作异常。"}');
						} else {
							res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + '}');
						}
					});
				} else if(req.body.reco) {
					replModel.recovey(req.params.repl, function(err, result) {
						if(err) {
							res.end('{"err":true,"errMsg":"还原操作异常。"}');
						} else {
							res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + '}');
						}
					});
				} else if(req.body.scor) {
					replModel.getReplScor(req.params.repl, function(err, result) {
						if(result.length > 0 && (result[0].replStat == 30 || result[0].replStat == 40)) {
							if(result[0].scor) {
								res.end('{"err":true,"errMsg":"该回盘已评价。"}');
							} else {
								replModel.score(req.params.repl, req.body.scor, req.body.scorDet, function(err, result) {
									if(err) {
										res.end('{"err":true,"errMsg":"评分操作异常。"}');
									} else {
										res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + '}');
									}
								});
							}
						} else {
							res.end('{"err":true,"errMsg":"该回盘未中标。"}');
						}
					});
				} else if(req.body.carrScor) {
					replModel.getReplScor(req.params.repl, function(err, result) {
						if(result.length > 0 && (result[0].replStat == 30 || result[0].replStat == 40)) {
							if(result[0].carrScor) {
								res.end('{"err":true,"errMsg":"该回盘已评价。"}');
							} else {
								replModel.carrScore(req.params.repl, req.body.carrScor, req.body.carrScorDet, function(err, result) {
									if(err) {
										res.end('{"err":true,"errMsg":"评分操作异常。"}');
									} else {
										res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + '}');
									}
								});
							}
						} else {
							res.end('{"err":true,"errMsg":"该回盘未中标。"}');
						}
					});
				} else {
					if(req.body.replStat == 30) {
						replModel.getEnquRepl(req.params.repl, function(err, result) {
							if(err || (!result.length)) {
								res.end('{"err":true,"errMsg":"对应询盘异常。"}');
							} else {
								if(result[0].repl) {
									res.end('{"err":true,"errMsg":"对应询盘已中标。"}');
								} else {
									console.log('result=' + JSON.stringify(result));
									enqu = result[0].enqu;
									repl = req.params.repl;
									user = result[0].enquer;
									repler = result[0].repler;
									EType = result[0].isGuar == 1 ? 'GENZB' : 'ENZB';
									cabDisp = result[0].cabDisp;
									if(result[0].currCos == 1) {
										currName = '¥';
									} else {
										currName = '$';
									}
									depo = result[0].allDepoCos;
									reqcompName = result[0].reqcompName;
									reqCompAlia = result[0].reqcompAlia;
									rescompName = result[0].rescompName;
									resCompAlia = result[0].rescompAlia;	
																											
									console.log('depo=' + depo);
									console.log('currName=' + currName);
									replModel.award(req.params.repl, enqu, function(err, result) {
										if(err || (!result.affectedRows)) {
											res.end('{"err":true,"errMsg":"中标操作失败。"}');
										} else {
											replModel.editState(req.params.repl, 30, function(err, resstr) {
												if(!err) {
													replModel.editcabDepoDet(req.params.repl, function(err, resFin) {
														if(!err) {
															//res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + '}');
															perscoreModel.getperscorebyType(EType, function(err, resultscore) {
																if(resultscore.length) {
																	score = resultscore[0].score;
																	perscoreModel.newperscore(user, EType, req.params.repl, '中标', function(err, newresult) {
																		if(!err) {
																			res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + ',"score":' + score + '}');
																		} else {
																			res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + ',"score":0}');
																		}
																	});
																} else {
																	res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + ',"score":0}');
																}
															});
														} else {
															res.end('{"err":true,"errMsg":' + resFin + '}');
														}
													});

													wmbbuserModel.getwxTokenByuser(user, function(err, resultpayUser) {
														console.log('resultpayUser=' + JSON.stringify(resultpayUser));
														if(resultpayUser.length > 0) {
															if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																	if(!err) {
																		accesstoken = resultaccesstoken[0].access_token;
																		//console.log('accesstoken='+accesstoken);
																		Openid = resultpayUser[0].wxtoken;
																		console.log('Openid=' + Openid);
																		//		accesstoken, type, openid,Id,currName,depo,stat,resCompAlia,rescompName,creatTime,
																		SendtoWeChat(accesstoken, 'F', Openid, enqu, repl, cabDisp, currName, depo, 10,
																			reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																			function(err, resp, body) {
																				if(!err && body) {
																					resObj = JSON.parse(body);
																					console.log(resObj);
																				}
																			})
																	}
																});
															}
														}
													});

													wmbbuserModel.getwxTokenByuser(repler, function(err, resultpayUser) {
														console.log('resultpayUser=' + JSON.stringify(resultpayUser));
														if(resultpayUser.length > 0) {
															if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																	if(!err) {
																		accesstoken = resultaccesstoken[0].access_token;
																		//console.log('accesstoken='+accesstoken);
																		Openid = resultpayUser[0].wxtoken;
																		console.log('Openid=' + Openid);
																		//		accesstoken, type, openid,Id,currName,depo,stat,resCompAlia,rescompName,creatTime,
																		SendtoWeChat(accesstoken, 'S', Openid, enqu, repl, cabDisp, currName, depo, 10,
																			reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																			function(err, resp, body) {
																				if(!err && body) {
																					resObj = JSON.parse(body);
																					console.log(resObj);
																				}
																			})
																	}
																});
															}
														}
													});

												} else {
													res.end('{"err":true,"errMsg":' + resstr + '}');
												}
											});
										}
									});
								}
							}
						});
					} else {
						replModel.editState(req.params.repl, req.body.replStat, function(err, result) {
							if(result.affectedRows) {
								res.end('{"err":false,"errMsg":"","repl":' + req.params.repl + '}');
							} else {
								res.end('{"err":true,"errMsg":"操作回盘失败。"}');
							}
						});
					}
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/', function(req, res) {
		var c, p, a;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if(result) {
				replModel.expire(0, function(err, result) {
					if(req.query.last) {
						replModel.getReplHistory(req.query.userName, req.query.rowCount, req.query.enqu, function(err, result) {
							a = [];
							result.forEach(function(row) {
								a.push('{"repl":' + row.repl + ',"carrName":"' + row.carrName + '","replTime":"' + row.replTime +
									'","sailDays":' + row.sailDays + '}');
							});
							res.end('{"err":false,"errMsg":"","rows":[' + a.join(',') + ']}');
						});
					} else if(req.query.unread) {
						replModel.getReplUnread(req.query.userName, function(err, result) {
							if(!err) {
								res.end('{"err":false,"errMsg":"","unreadCount":' + result[0].unreadCount + '}');
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
					} else {
						if(req.query.rowCount) {
							c = parseInt(req.query.rowCount);
						} else {
							c = 0;
						}
						if(req.query.pageIndex) {
							p = parseInt(req.query.pageIndex);
						} else {
							p = 1;
						}
						replModel.getReplsCount(req.query.userName, req.query.enqu, req.query.serv, req.query.depaPort,
							req.query.destPort, req.query.enquer, req.query.repler, req.query.replTimeFrom,
							req.query.replTimeTo, (req.query.skipOnly === 'true') || (req.query.skipOnly === '1'),
							(req.query.unreplOnly === 'true') || (req.query.unreplOnly === '1'), req.query.enquStat,
							function(err, resultCount) {
								if(!err) {
									replModel.getRepls(req.query.userName, c, p, req.query.enqu, req.query.serv, req.query.depaPort,
										req.query.destPort, req.query.enquer, req.query.repler, req.query.replTimeFrom,
										req.query.replTimeTo, (req.query.skipOnly === 'true') || (req.query.skipOnly === '1'),
										(req.query.unreplOnly === 'true') || (req.query.unreplOnly === '1'), req.query.enquStat,
										function(err, result) {
											res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows + ',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
										});
								} else {
									res.end('{"err":true,"errMsg":"操作异常。"}');
								}
							});
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/:repl/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if(result) {
				replModel.getRepl(req.params.repl, function(err, result) {
					if(result.length) {
						res.end('{"err":false,"errMsg":"","repl":' + JSON.stringify(result[0]) + '}');
						replModel.read(req.query.userName, req.params.repl);
					} else {
						res.end('{"err":true,"errMsg":"该回盘不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
};