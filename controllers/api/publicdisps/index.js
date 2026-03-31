'use strict';

var dispModel = require('../../../models/disp.js');
var lineModel = require('../../../models/line.js');
var portModel = require('../../../models/port.js');
var servModel = require('../../../models/serv.js');
var userModel = require('../../../models/wmbbusers.js');
var compModel = require('../../../models/comp.js');
var carrModel = require('../../../models/carr.js');
var servOptiModel = require('../../../models/servOpti.js');
var evaluationModel = require('../../../models/evaluation.js');
var interactModel = require('../../../models/interact.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		var user, recommend, idbyuser;
		if (req.query.isAdva) {
			dispModel.getViewPermB(req.query.userName, function(err, ViewPermresult) {
				if (ViewPermresult.length > 0) {
					user = ViewPermresult[0].user;
					dispModel.getDispAdvaCount(1, req.query.isPlat, req.query.serv,
						req.query.depaPort, req.query.destPort,
						req.query.advaType, req.query.booking, req.query.freight, req.query.qing,
						req.query.shipSpace,
						function(err, resultCount) {
							console.log('resultCount='+ JSON.stringify(resultCount));
							console.log('err='+ err);
							if (resultCount.length > 0) {
								dispModel.getDispAdvas(req.query.rowCount, req.query.pageIndex,
									0, user, 1, req.query.isPlat, req.query.serv,
									 //resView[0].viewCont   关闭权限这段加上
									req.query.depaPort, req.query.destPort, req.query
									.advaType, req.query.booking,
									req.query.freight, req.query.qing, req.query.shipSpace,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"ISUser":' + ViewPermresult[0].ISUser +
											//',"ISLish":' + ViewPermresult[0].ISLish +
											',"ISEV":' + ViewPermresult[0].ISEV +
											',"ISIM":' + ViewPermresult[0].ISIM +
											',"ISHUser":' + ViewPermresult[0].ISHUser +
											',"ISHEV":' + ViewPermresult[0].ISHEV +
											',"ISHIM":' + ViewPermresult[0].ISHIM +
											',"enqu":' + ViewPermresult[0].enqu +
											',"rows":' + JSON.stringify(result) + '}');
										dispModel.newhis(user, req.query.serv, 0, 0, req.query.depaPort, 0, req.query.destPort, 0);
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					dispModel.getDispAdvaCount(1, req.query.isPlat, req.query.serv,
						req.query.depaPort, req.query.destPort,
						req.query.advaType, req.query.booking, req.query.freight, req.query.qing,
						req.query.shipSpace,
						function(err, resultCount) {
							console.log('resultCount='+ JSON.stringify(resultCount));
							console.log('err='+ err);
							if (resultCount.length > 0) {
								dispModel.getDispAdvas(req.query.rowCount, req.query.pageIndex,
									0, 0, 1, req.query.isPlat, req.query.serv,
									 //resView[0].viewCont   关闭权限这段加上
									req.query.depaPort, req.query.destPort, req.query
									.advaType, req.query.booking,
									req.query.freight, req.query.qing, req.query.shipSpace,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"rows":' + JSON.stringify(result) + '}');
										//dispModel.newhis(user, req.query.serv, 0, 0, req.query.depaPort, 0, req.query.destPort, 0);
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
					
					//res.end('{"err":true,"errMsg":"无查看权限。请联系客服电话13505741577"}');
				}
			});
		}
		if (req.query.isAdvarecommend) {
			dispModel.getViewPermB(req.query.userName, function(err, ViewPermresult) {
				if (ViewPermresult.length > 0) {
					user = ViewPermresult[0].user;
					dispModel.getRecommend(user,'YJ', req.query.idbyuser, function(err, resultRecommend){
						recommend=resultRecommend[0].Recommend;
						dispModel.getRecommendCount(recommend,user,function(err, resultCount) {
							console.log('resultCount='+ JSON.stringify(resultCount));
							console.log('err='+ err);
							idbyuser=req.query.idbyuser>resultCount[0].maxbyday||req.query.idbyuser==0?resultCount[0].maxbyday:req.query.idbyuser;
							if (resultCount.length > 0) {
								dispModel.getDispAdvas(req.query.rowCount, req.query.pageIndex,recommend, user, 1, req.query.isPlat, req.query.serv,
									req.query.depaPort, req.query.destPort, req.query.advaType, req.query.booking,
									req.query.freight, req.query.qing, req.query.shipSpace,
									function(err, result) {
										console.log('result='+JSON.stringify(result));
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"recommend":' + recommend +
											',"idbyuser":' + idbyuser +
											',"maxbyday":' + resultCount[0].maxbyday +
											',"countbyday":' + resultCount[0].countbyday +
											',"ISUser":' + ViewPermresult[0].ISUser +
											//',"ISLish":' + ViewPermresult[0].ISLish +
											',"ISEV":' + ViewPermresult[0].ISEV +
											',"ISIM":' + ViewPermresult[0].ISIM +
											',"enqu":' + ViewPermresult[0].enqu +
											',"ISHUser":' + ViewPermresult[0].ISHUser +
											',"ISHEV":' + ViewPermresult[0].ISHEV +
											',"ISHIM":' + ViewPermresult[0].ISHIM +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
					});
				} else {
					res.end('{"err":true,"errMsg":"无查看权限。请联系客服电话13505741577"}');
				}
			});			
		}
		
		if (req.query.isCont) {
			dispModel.getViewPermF(req.query.userName, function(err, ViewPermresult) {
				//console.log(JSON.stringify(ViewPermresult));
				if (ViewPermresult.length > 0) {
					user = ViewPermresult[0].user;
					dispModel.getDispContCount(1, req.query.isPlat, req.query.serv,
						req.query.servOpti, req.query.port, req.query.compName,
						function(err, resultCount) {
							if (resultCount.length>0) {
								dispModel.getDispConts(req.query.rowCount, req.query.pageIndex,
									0, user, 1, req.query.isPlat, req.query.serv,
									req.query.servOpti, req.query.port, req.query.compName,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"ISUser":' + ViewPermresult[0].ISUser +
											//',"ISLish":' + ViewPermresult[0].ISLish +
											',"ISEV":' + ViewPermresult[0].ISEV +
											',"ISIM":' + ViewPermresult[0].ISIM +
											',"ISHUser":' + ViewPermresult[0].ISHUser +
											',"ISHEV":' + ViewPermresult[0].ISHEV +
											',"ISHIM":' + ViewPermresult[0].ISHIM +
											',"rows":' + JSON.stringify(result) + '}');
										dispModel.newhis(user, req.query.serv, req.query.servOpti, req.query.port, 0, 0, 0, 0);
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					dispModel.getDispContCount(1, req.query.isPlat, req.query.serv,
						req.query.servOpti, req.query.port,
						function(err, resultCount) {
							if (resultCount.length>0) {
								dispModel.getDispConts(req.query.rowCount, req.query.pageIndex,
									0, 0, 1, req.query.isPlat,  req.query.serv,
									 //resView[0].viewCont  关闭权限这段加上
									req.query.servOpti, req.query.port,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
					//res.end('{"err":true,"errMsg":"无查看权限。请联系客服电话13505741577"}');
				}
			});
		}
		if (req.query.isContrecommend) {
			dispModel.getViewPermF(req.query.userName, function(err, ViewPermresult) {
				if (ViewPermresult.length > 0) {
					user = ViewPermresult[0].user;
					dispModel.getRecommend(user,'FW', req.query.idbyuser, function(err, resultRecommend){
						recommend=resultRecommend[0].Recommend;
						dispModel.getRecommendCount(recommend,user,function(err, resultCount) {
							console.log('resultCount='+ JSON.stringify(resultCount));
							console.log('err='+ err);
							idbyuser=req.query.idbyuser>resultCount[0].maxbyday||req.query.idbyuser==0?resultCount[0].maxbyday:req.query.idbyuser;
							if (resultCount.length > 0) {
								dispModel.getDispConts(req.query.rowCount, req.query.pageIndex,
									recommend, user, 1, req.query.isPlat, req.query.serv,
									req.query.servOpti, req.query.port, req.query.compName,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"recommend":' + recommend +
											',"idbyuser":' + idbyuser +
											',"maxbyday":' + resultCount[0].maxbyday +
											',"countbyday":' + resultCount[0].countbyday +
											',"ISUser":' + ViewPermresult[0].ISUser +
											//',"ISLish":' + ViewPermresult[0].ISLish +
											',"ISEV":' + ViewPermresult[0].ISEV +
											',"ISIM":' + ViewPermresult[0].ISIM +
											',"ISHUser":' + ViewPermresult[0].ISHUser +
											',"ISHEV":' + ViewPermresult[0].ISHEV +
											',"ISHIM":' + ViewPermresult[0].ISHIM +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
					});
				} else {
					res.end('{"err":true,"errMsg":"无查看权限。请联系客服电话13505741577"}');
				}
			});			
		}
		if (req.query.isVip) {
			dispModel.getViewPermV(req.query.userName, function(err, ViewPermresult) {
				console.log(JSON.stringify(ViewPermresult));
				if (ViewPermresult.length > 0) {
					user = ViewPermresult[0].user;
					dispModel.getDispVipCount(req.query.userAcco, req.query.compName, req.query
						.name, req.query.indu, req.query.port, req.query.certNo, req.query.addr,
						function(err, resultCount) {
							if (resultCount.length>0) {
								dispModel.getDispVips(req.query.rowCount, req.query.pageIndex, 
									0, user,  req.query.userAcco, req.query.compName, req.query.name,
									req.query.indu, req.query.port, req.query.certNo, req.query.addr,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"ISUser":' + ViewPermresult[0].ISUser +
											//',"ISLish":' + ViewPermresult[0].ISLish +
											',"ISEV":' + ViewPermresult[0].ISEV +
											',"ISIM":' + ViewPermresult[0].ISIM +
											',"ISHUser":' + ViewPermresult[0].ISHUser +
											',"ISHEV":' + ViewPermresult[0].ISHEV +
											',"ISHIM":' + ViewPermresult[0].ISHIM +
											',"rows":' + JSON.stringify(result) + '}');
											if (req.query.port>0) {
												dispModel.newhis(user, 0, 0, req.query.port, 0, 0, 0, 0);
											}
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					dispModel.getDispVipCount(req.query.userAcco, req.query.compName, req.query
						.name, req.query.indu, req.query.port, req.query.certNo, req.query.addr,
						function(err, resultCount) {
							if (resultCount.length>0) {
								dispModel.getDispVips(req.query.rowCount, req.query.pageIndex,
									0, 0, req.query.userAcco, req.query.compName, req.query.name,
									req.query.indu, req.query.port, req.query.certNo, req.query.addr,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
					//res.end('{"err":true,"errMsg":"无查看权限。请联系客服电话13505741577"}');
				}
			});
		}
		if (req.query.isViprecommend) {
			dispModel.getViewPermV(req.query.userName, function(err, ViewPermresult) {
				if (ViewPermresult.length > 0) {
					user = ViewPermresult[0].user;
					console.log('user='+user);
					dispModel.getRecommend(user,'VIP', req.query.idbyuser, function(err, resultRecommend){
						recommend=resultRecommend[0].Recommend;
						console.log('recommend='+recommend);
						dispModel.getRecommendCount(recommend,user,function(err, resultCount) {
							console.log('resultCount='+ JSON.stringify(resultCount));
							console.log('err='+ err);

							idbyuser=req.query.idbyuser>resultCount[0].maxbyday||req.query.idbyuser==0?resultCount[0].maxbyday:req.query.idbyuser;
							console.log('recommend='+ recommend);
							console.log('idbyuser1='+ req.query.idbyuser);
							console.log('maxbyday='+ resultCount[0].maxbyday);
							console.log('idbyuser2='+ idbyuser);
							if (resultCount.length>0&&recommend>0) {
									dispModel.getDispVips(req.query.rowCount, req.query.pageIndex, 
									recommend, user,  req.query.userAcco, req.query.compName, req.query.name,
									req.query.indu, req.query.port, req.query.certNo, req.query.addr,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"recommend":' + recommend +
											',"idbyuser":' + idbyuser +
											',"maxbyday":' + resultCount[0].maxbyday +
											',"countbyday":' + resultCount[0].countbyday +
											',"ISUser":' + ViewPermresult[0].ISUser +
											//',"ISLish":' + ViewPermresult[0].ISLish +
											',"ISEV":' + ViewPermresult[0].ISEV +
											',"ISIM":' + ViewPermresult[0].ISIM +
											',"ISHUser":' + ViewPermresult[0].ISHUser +
											',"ISHEV":' + ViewPermresult[0].ISHEV +
											',"ISHIM":' + ViewPermresult[0].ISHIM +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":false,"errMsg":"","totalRows":' +
									resultCount[0].totalRows +
									',"rowCount":0' +
									',"recommend":' + recommend +
									',"idbyuser":' + idbyuser +
									',"maxbyday":' + resultCount[0].maxbyday +
									',"countbyday":' + resultCount[0].countbyday +
									',"ISUser":' + ViewPermresult[0].ISUser +
									//',"ISLish":' + ViewPermresult[0].ISLish +
									',"ISEV":' + ViewPermresult[0].ISEV +
									',"ISIM":' + ViewPermresult[0].ISIM +
									',"ISHUser":' + ViewPermresult[0].ISHUser +
									',"ISHEV":' + ViewPermresult[0].ISHEV +
									',"ISHIM":' + ViewPermresult[0].ISHIM +
									',"rows":[]}');
							}
						});
					});
				} else {
					res.end('{"err":true,"errMsg":"无查看权限。请联系客服电话13505741577"}');
				}
			});			
		}
		if (req.query.isBlack) {
			dispModel.getBlackCount(req.query.guar, req.query.userAcco, req.query.compAlia, req.query.mobi,
				req.query.listType,
				function(err, resultCount) {
					if (resultCount.length>0) {
						dispModel.getBlacks(req.query.rowCount, req.query.pageIndex, req.query.guar, req
							.query.userAcco,
							req.query.compAlia, req.query.mobi, req.query.listType,
							function(err, result) {
								res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0]
									.totalRows +
									',"rowCount":' + result.length + ',"rows":' + JSON
									.stringify(result) + '}');
							});
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
		}
		if (req.query.isCheck) {
			dispModel.viewCont(msg.user, msg.comp, function(err, resView) {
				if (resView[0].viewCont > 0) {
					res.end('{"err":false,"errMsg":""}');
				} else {
					res.end('{"err":true,"errMsg":""}');
				}
			});
		}
		if (req.query.recentPort) {
			portModel.getRecentPorts(req.query.userName, req.query.serv, req.query.line, req.query.type,
				function(err, result) {
					if (!err) {
						res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
		}
		if (req.query.isPort) {
			portModel.getPortCount(req.query.serv, req.query.line, req.query.name, req.query.hot, 0,
				function(err, resultCount) {
					if (!err) {
						portModel.getPorts(req.query.rowCount, req.query.pageIndex, req.query.serv, req
							.query.line,
							req.query.name, req.query.hot, 0,
							function(err, result) {
								res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0]
									.totalRows +
									',"rowCount":' + result.length + ',"rows":' + JSON
									.stringify(result) + '}');
							});
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
		}
		if (req.query.isLine) {
			lineModel.getLineCount(req.query.lineType, function(err, resultCount) {
				if (!err) {
					lineModel.getLines(req.query.rowCount, req.query.pageIndex, req.query.lineType,
						function(err, result) {
							res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
								',"rowCount":' + result.length + ',"rows":' + JSON
								.stringify(result) + '}');
						});
				} else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});
		}
		if (req.query.isServ) {
			servModel.getServCount(req.query.servType, function(err, resultCount) {
				if (!err) {
					servModel.getServs(req.query.rowCount, req.query.pageIndex, req.query.servType,
						function(err, result) {
							res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0]
								.totalRows +
								',"rowCount":' + result.length + ',"rows":' + JSON
								.stringify(result) + '}');
						});
				} else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});
		}
		if (req.query.isCarr) {
			carrModel.getCarrCount(req.query.serv, req.query.hot, req.query.CarrName, function(err,
				resultCount) {
				if (!err) {
					carrModel.getCarrs(req.query.rowCount, req.query.pageIndex, req.query.serv, req
						.query.hot,req.query.CarrName,
						function(err, result) {
							res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0]
								.totalRows +
								',"rowCount":' + result.length + ',"rows":' + JSON
								.stringify(result) + '}');
						});
				} else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});
		}
		if (req.query.isservOptis) {
			servOptiModel.getServOptiCount(req.query.serv, function(err, resultCount) {
				if (!err) {
					servOptiModel.getServOptis(req.query.rowCount, req.query.pageIndex, req.query
						.serv,
						function(err, result) {
							res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0]
								.totalRows +
								',"rowCount":' + result.length + ',"rows":' + JSON
								.stringify(result) + '}');
						});
				} else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});
		}
		if (req.query.isenqu) {
			dispModel.getEnqus(req.query.enquer, function(err, result) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.isrepl) {
			dispModel.getRepls(req.query.repler, function(err, result) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON
					.stringify(result) + '}');
			});
		}
		if (req.query.isHisPort) {
			dispModel.getPortByuser(req.query.user, function(err, result) {
				res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
					',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.isCus) {
			dispModel.getViewPermC(req.query.user, function(err, ViewPermresult) {
				console.log(JSON.stringify(ViewPermresult));
				user = ViewPermresult[0].user;
				if (ViewPermresult[0].IsCus>=0) {
					dispModel.GetCustomsCount(req.query.user, req.query.serv, req.query.depaPort, req.query.depaLine, req.query.destPort, req.query.destLine, function(err, resultCount) {
						console.log('resultCount='+ JSON.stringify(resultCount));
						console.log('err='+ err);
						if (resultCount.length>0) {
							dispModel.GetCustoms(req.query.rowCount, req.query.pageIndex, req.query.user, req.query.serv, req.query.depaPort, req.query.depaLine, req.query.destPort, req.query.destLine, function(err, result) {
								res.end('{"err":false,"errMsg":"","totalRows":' 
										+ resultCount[0].totalRows
										+',"rowCount":' + result.length 
										+',"ISIM":1' 
										+ ',"rows":' + JSON.stringify(result) + '}');
								dispModel.newhis(user, req.query.serv, 0, 0, req.query.depaPort, req.query.depaLine, req.query.destPort, req.query.destLine);
							});							
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"无查看权限。请联系客服电话13505741577"}');
				}
			});
		}
		if (req.query.isHisDepaPort) {
			dispModel.getDepaPortByuser(req.query.user, function(err, result) {
				res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
					',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.isHisDestPort) {
			dispModel.getDestPortByuser(req.query.user, function(err, result) {
				res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
					',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.isHisYJ) {
			dispModel.getYJByuser(req.query.user, function(err, result) {
				res.end('{"err":false,"errMsg":""'  +
					',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.isHisFW) {
			dispModel.getFWByuser(req.query.user, function(err, result) {
				res.end('{"err":false,"errMsg":""'  +
					',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.isHisCUS) {
			dispModel.getCUSByuser(req.query.user, function(err, result) {
				res.end('{"err":false,"errMsg":""'  +
					',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.isInteract) {
			interactModel.getinteracts(req.query.Type, function(err, result) {
				if (!err && result.length > 0) {
					console.log('result=' + JSON.stringify(result));
					res.end('{"err":false,"errMsg":"","interact":' + JSON.stringify(result[0]) +
						'}');
				} else {
					res.end('{"err":true,"errMsg":"","interact":""}');
				}
			});
		}
		if (req.query.isInteractBaidu) {
			interactModel.getinteractsBaidu(function(err, result) {
				if (!err && result.length > 0) {
					console.log('result=' + JSON.stringify(result));
					res.end('{"err":false,"errMsg":"","interact":' + JSON.stringify(result) +'}');
				} else {
					res.end('{"err":true,"errMsg":"","interact":""}');
				}
			});
		}
	});

	//详情
	router.get('/:disp/', function(req, res) {
		var comp;
		if (req.query.isAdva) {
			dispModel.getDispAdva(1, req.params.disp, function(err, result) { //resView[0].viewCont
				console.log(JSON.stringify(result));
				comp = result[0].comp;
				if (result.length) {
					if (req.query.user&&req.query.user>0) {
						dispModel.newscan('YJ',result[0].advantage,result[0].user,req.query.user);
					}
					compModel.getcomppics(comp, function(err, picresult){
						if (picresult.length>0) {
							res.end('{"err":false,"errMsg":"","adva":' + JSON.stringify(result[0]) + ',"pics":'+JSON.stringify(picresult)+ '}');
						} else {
							res.end('{"err":false,"errMsg":"","adva":' + JSON.stringify(result[0]) + ',"pics":[]}');
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"运价优势不存在。"}');
				}
			});
		}
		if (req.query.isAdvaShare) {
			dispModel.getDispAdvaByKeyFields(req.params.disp, function(err, result) { //disp 是KeyFields
				console.log(JSON.stringify(result));
				if (result.length) {
					res.end('{"err":false,"errMsg":"","adva":' + JSON.stringify(result[0]) + '}');
				} else {
					res.end('{"err":true,"errMsg":"运价优势不存在。"}');
				}
			});
		}
		if (req.query.isCont) {
			dispModel.getDispCont(1, req.params.disp, function(err, result) { //resView[0].viewCont
				comp = result[0].comp;
				if (result.length) {
					if (req.query.user&&req.query.user>0) {
						dispModel.newscan('FW',result[0].cont,result[0].user,req.query.user);
					}
					compModel.getcomppics(comp, function(err, picresult){
						if (picresult.length>0) {
							res.end('{"err":false,"errMsg":"","cont":' + JSON.stringify(result[0]) + ',"pics":'+JSON.stringify(picresult)+ '}');
						} else {
							res.end('{"err":false,"errMsg":"","cont":' + JSON.stringify(result[0]) + ',"pics":[]}');
						}
					});
					
					//res.end('{"err":false,"errMsg":"","cont":' + JSON.stringify(result[0]) + '}');
				} else {
					res.end('{"err":true,"errMsg":"服务优势不存在。"}');
				}
			});
		}
		if (req.query.isContShare) {
			dispModel.getDispContByKeyFields(req.params.disp, function(err, result) { //disp 是KeyFields
				if (result.length) {
					res.end('{"err":false,"errMsg":"","cont":' + JSON.stringify(result[0]) + '}');
				} else {
					res.end('{"err":true,"errMsg":"服务优势不存在。"}');
				}
			});
		}
		if (req.query.isUser) {
			userModel.getUser(req.params.disp, req.query.leav, function(err, result) { //此处disp是user
				comp = result[0].comp;
				if (result.length) {
					compModel.getcomppics(comp, function(err, picresult){
						if (picresult.length>0) {
							res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + ',"pics":'+JSON.stringify(picresult)+ '}');
						} else {
							res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + ',"pics":[]}');
						}
					});
					
					//res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + '}');
				} else {
					res.end('{"err":true,"errMsg":"用户不存在。"}');
				}
			});
		}
		if (req.query.isUserShare) {
			userModel.getUserByKeyFields(req.params.disp, function(err, result) { //此处disp是KeyFields
				if (result.length) {
					res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + '}');
				} else {
					res.end('{"err":true,"errMsg":"用户不存在。"}');
				}
			});
		}
		if (req.query.isCusUser) {
			userModel.getUser(req.params.disp, req.query.leav, function(err, result) { //此处disp是user
				comp = result[0].comp;
				if (result.length) {
					if (req.query.user&&req.query.user>0) {
						dispModel.newscan('CUS',result[0].user,result[0].user,req.query.user);
					}
					compModel.getcomppics(comp, function(err, picresult){
						if (picresult.length>0) {
							res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + ',"pics":'+JSON.stringify(picresult)+ '}');
						} else {
							res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + ',"pics":[]}');
						}
					});
					
					//res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + '}');
					dispModel.editUserCusTimes(req.query.user);
				} else {
					res.end('{"err":true,"errMsg":"用户不存在。"}');
				}
			});
		}
		if (req.query.isCusEvl) {
			evaluationModel.statByuser(req.params.disp, req.query.serv, req.query.servOpti, req.query.depaPort, req.query.destPort, req.query.port, function (err, result) {
				if (result.length) {
					res.end('{"err":false,"errMsg":"","stat":' + JSON.stringify(result[0]) + '}');
					dispModel.editUserCusTimes(req.query.buser);
				}
				else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});
		}
	});

	router.get('/Stat/:user/', function(req, res) {
		evaluationModel.getevaluationStat(req.params.user, function(err, result) {
			if (result.length) {
				res.end('{"err":false,"errMsg":"","evaluation":' + JSON.stringify(result[0]) + '}');
			} else {
				res.end('{"err":true,"errMsg":"操作异常。"}');
			}
		});
	});

	router.post('/newscan/', function(req, res) {
		dispModel.newscan(req.body.EType,req.body.ID,req.body.user,req.body.linkuser,function(err, result) {
			res.end('{"err":false,"errMsg":""}');
		});
	});

};